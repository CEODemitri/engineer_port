<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { PORTFOLIO_CONTENT, type ProjectItem } from '$lib/constants';
	import { ExternalLink, Github, ArrowUpRight, X } from './icons';

	const skills = PORTFOLIO_CONTENT.skills;
	const projects = PORTFOLIO_CONTENT.projects;

	const categories = ['All', 'UI', 'Design', 'Web', 'Software'] as const;
	type CategoryFilter = (typeof categories)[number];

	let selectedCategory = $state<CategoryFilter>('All');
	let activeStageIndex = $state(0);
	let stagePaused = $state(false);
	let stageProgress = $state(0);
	let stageMouseX = $state(0);
	let stageMouseY = $state(0);

	// Pointer drag state for vertical/horizontal swipe on stage
	let pointerStartY = 0;
	let pointerStartX = 0;
	let isPointerDragging = false;

	let activeCaseStudy = $state<ProjectItem | null>(null);
	let activeMediaIndex = $state(0);

	let activeStageProject = $derived(projects[activeStageIndex]);

	// Filtered studio projects for the shelf grid
	let filteredProjects = $derived(
		selectedCategory === 'All'
			? projects
			: projects.filter((p) => p.category.english === selectedCategory)
	);

	// Other projects for the Foldwild-style bottom shelf inside the Case Study Viewer
	let otherProjects = $derived(
		activeCaseStudy ? projects.filter((p) => p.id !== activeCaseStudy?.id) : []
	);

	// Mobile lightweight skills display: active 6 slots with randomized crossfade
	const MOBILE_SLOT_COUNT = 6;
	let mobileSlots = $state<number[]>([0, 1, 2, 3, 4, 5]);
	let fadingSlot = $state<number | null>(null);
	let slotTimer: ReturnType<typeof setInterval> | null = null;
	let stageAutoplayTimer: ReturnType<typeof setInterval> | null = null;

	// Reactive clone of repo timestamps so GitHub sync updates Mika cleanly
	let repoTimestamps = $state<Record<number, { createdAt?: string; pushedAt?: string }>>({
		3: {
			createdAt: projects.find((p) => p.id === 3)?.repoCreatedAt,
			pushedAt: projects.find((p) => p.id === 3)?.repoPushedAt
		}
	});

	function getDynamicActivityRow(project: ProjectItem): string {
		const liveMeta = repoTimestamps[project.id];
		const createdAt = liveMeta?.createdAt || project.repoCreatedAt;
		const pushedAt = liveMeta?.pushedAt || project.repoPushedAt;

		if (createdAt) {
			const created = new Date(createdAt);
			const pushed = pushedAt ? new Date(pushedAt) : null;
			const now = new Date();

			const daysAlive = Math.max(
				1,
				Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
			);

			let lastTouchStr = 'recently';
			if (pushed) {
				const diffDays = Math.max(
					0,
					Math.floor((now.getTime() - pushed.getTime()) / (1000 * 60 * 60 * 24))
				);
				if (diffDays === 0) {
					lastTouchStr = 'today';
				} else if (diffDays === 1) {
					lastTouchStr = 'yesterday';
				} else if (diffDays < 7) {
					lastTouchStr = `${diffDays} days ago`;
				} else if (diffDays < 30) {
					const weeks = Math.floor(diffDays / 7);
					lastTouchStr = `${weeks} week${weeks > 1 ? 's' : ''} ago`;
				} else if (diffDays < 365) {
					const months = Math.floor(diffDays / 30.4);
					lastTouchStr = `${months} month${months > 1 ? 's' : ''} ago`;
				} else {
					const years = Math.floor(diffDays / 365);
					lastTouchStr = `${years} year${years > 1 ? 's' : ''} ago`;
				}
			}
			return `${daysAlive} days alive, last touched ${lastTouchStr}`;
		}
		return project.activityRow;
	}

	function selectStage(idx: number) {
		activeStageIndex = ((idx % projects.length) + projects.length) % projects.length;
		stageProgress = 0;
	}

	function handleStagePointerDown(e: PointerEvent) {
		// Ignore drag when pressing interactive links or buttons inside the stage
		const target = e.target as HTMLElement | null;
		if (target?.closest('a, button')) return;
		pointerStartY = e.clientY;
		pointerStartX = e.clientX;
		isPointerDragging = true;
	}

	function handleStagePointerUp(e: PointerEvent) {
		if (!isPointerDragging) return;
		isPointerDragging = false;
		const dy = e.clientY - pointerStartY;
		const dx = e.clientX - pointerStartX;
		if (Math.abs(dy) > 48 || Math.abs(dx) > 48) {
			if (dy < -48 || dx < -48) {
				selectStage(activeStageIndex + 1);
			} else if (dy > 48 || dx > 48) {
				selectStage(activeStageIndex - 1);
			}
		}
	}

	function handleStageMouseMove(e: MouseEvent) {
		const target = e.currentTarget as HTMLElement;
		if (!target) return;
		const rect = target.getBoundingClientRect();
		stageMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
		stageMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
	}

	function handleStageMouseLeave() {
		stageMouseX = 0;
		stageMouseY = 0;
		stagePaused = false;
		isPointerDragging = false;
	}

	function openCaseStudy(project: ProjectItem) {
		activeCaseStudy = project;
		activeMediaIndex = 0;
		const idx = projects.findIndex((p) => p.id === project.id);
		if (idx !== -1) {
			activeStageIndex = idx;
			stageProgress = 0;
		}
	}

	function closeCaseStudy() {
		activeCaseStudy = null;
	}

	function handleExternalOpen(e: Event) {
		const custom = e as CustomEvent<{ projectId?: number }>;
		const projectId = custom.detail?.projectId;
		if (projectId) {
			const match = projects.find((p) => p.id === projectId);
			if (match) {
				selectedCategory = 'All';
				setTimeout(() => {
					openCaseStudy(match);
				}, 320);
			}
		}
	}

	function handleGlobalKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape' && activeCaseStudy) {
			closeCaseStudy();
		}
	}

	onMount(() => {
		if (typeof window !== 'undefined') {
			window.addEventListener('open-project-case-study', handleExternalOpen);
			window.addEventListener('keydown', handleGlobalKeyDown);

			// Live GitHub repository sync for Mika
			fetch('https://api.github.com/repos/ceodemitri/mika')
				.then((res) => (res.ok ? res.json() : null))
				.then((data) => {
					if (data && data.pushed_at) {
						repoTimestamps = {
							...repoTimestamps,
							3: {
								createdAt: data.created_at || repoTimestamps[3]?.createdAt,
								pushedAt: data.pushed_at
							}
						};
					}
				})
				.catch((err) => console.warn('Mika live GitHub sync:', err));

			// Mobile random crossfade skill slots
			slotTimer = setInterval(() => {
				const slotIdx = Math.floor(Math.random() * MOBILE_SLOT_COUNT);
				fadingSlot = slotIdx;

				setTimeout(() => {
					const currentIndices = new Set(mobileSlots);
					const availableIndices = skills.map((_, i) => i).filter((i) => !currentIndices.has(i));

					if (availableIndices.length > 0) {
						const nextSkillIdx =
							availableIndices[Math.floor(Math.random() * availableIndices.length)];
						mobileSlots[slotIdx] = nextSkillIdx;
						mobileSlots = [...mobileSlots];
					}

					setTimeout(() => {
						if (fadingSlot === slotIdx) {
							fadingSlot = null;
						}
					}, 50);
				}, 380);
			}, 2400);

			// Foldwild-inspired 6s stage autoplay (pauses while hovering or modal open)
			const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			if (!prefersReduced) {
				stageAutoplayTimer = setInterval(() => {
					if (stagePaused || activeCaseStudy) return;
					stageProgress += 1.65;
					if (stageProgress >= 100) {
						stageProgress = 0;
						activeStageIndex = (activeStageIndex + 1) % projects.length;
					}
				}, 100);
			}
		}
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('open-project-case-study', handleExternalOpen);
			window.removeEventListener('keydown', handleGlobalKeyDown);
		}
		if (slotTimer) clearInterval(slotTimer);
		if (stageAutoplayTimer) clearInterval(stageAutoplayTimer);
	});
</script>

<section
	id="skills-projects"
	data-section="03"
	class="snap-section relative min-h-screen min-h-dvh w-full flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 sm:py-24 z-10 bg-transparent border-t border-[#1D1B2E]/8"
	aria-label="Skills and Featured Work"
>
	<div class="max-w-6xl w-full mx-auto">
		<!-- Section Header -->
		<div class="flex flex-wrap items-baseline justify-between gap-4 pb-6 mb-4">
			<span class="font-mono text-xs uppercase tracking-[0.14em] text-[#55535F]">
				03 · Selected Works &amp; Stack
			</span>
			<span class="font-mono text-xs text-[#64626E] tabular-nums">
				{skills.length} Technologies · 04 Editions
			</span>
		</div>

		<div class="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
			<div>
				<h2
					class="font-heading font-semibold text-[#1D1B2E] tracking-[-0.02em] leading-[1.08]"
					style="font-size: clamp(1.85rem, 3.8vw, 2.75rem); text-wrap: balance;"
				>
					Interactive Production Showcase
				</h2>
				<p class="font-body text-sm sm:text-base text-[#55535F] mt-2.5 max-w-2xl">
					Step through each edition on the pastel stage or inspect the collection below for
					architecture notes and live repositories.
				</p>
			</div>
		</div>

		<!-- ─── Part A: Foldwild-Inspired Interactive Pastel Stage ─── -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			class="relative rounded-3xl overflow-hidden border border-[#1D1B2E]/10 shadow-[0_24px_64px_rgba(29,27,46,0.08)] backdrop-blur-md transition-colors duration-700 mb-14 select-none"
			style="background-color: {activeStageProject.pastel.washRgba};"
			role="region"
			aria-label="Featured projects interactive stage"
			onmouseenter={() => (stagePaused = true)}
			onmousemove={handleStageMouseMove}
			onmouseleave={handleStageMouseLeave}
			onpointerdown={handleStagePointerDown}
			onpointerup={handleStagePointerUp}
		>
			<div
				class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center p-6 sm:p-9 lg:p-12 min-h-[520px] lg:min-h-[560px]"
			>
				<!-- Left Column: Vertical Numbered Tab List + 2px Animated Progress Bar (Foldwild §5.4) -->
				<div class="lg:col-span-4 flex flex-col justify-between h-full">
					<div>
						<p class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#1D1B2E]/65 mb-5">
							Edition Index
						</p>

						<div
							class="flex flex-row lg:flex-col gap-3 sm:gap-4 overflow-x-auto pb-2 lg:pb-0"
							role="tablist"
							aria-label="Select featured edition"
						>
							{#each projects as project, idx}
								{@const isActive = activeStageIndex === idx}
								<button
									type="button"
									role="tab"
									aria-selected={isActive}
									onclick={() => selectStage(idx)}
									onkeydown={(e) => {
										if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
											e.preventDefault();
											selectStage(idx + 1);
										} else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
											e.preventDefault();
											selectStage(idx - 1);
										}
									}}
									class="relative pl-4 py-1.5 text-left cursor-pointer transition-opacity duration-300 shrink-0 lg:shrink group {isActive
										? 'opacity-100'
										: 'opacity-55 hover:opacity-85'}"
								>
									<!-- Vertical 2px Progress Line on Left Edge -->
									<span
										class="absolute left-0 top-1 bottom-1 w-[2px] bg-[#1D1B2E]/18 overflow-hidden"
										aria-hidden="true"
									>
										{#if isActive}
											<span
												class="block w-full bg-[#1D1B2E] transition-[height] duration-100 ease-linear"
												style="height: {stageProgress}%;"
											></span>
										{/if}
									</span>

									<span class="flex items-baseline gap-2.5 whitespace-nowrap">
										<span class="font-mono text-[0.68rem] text-[#1D1B2E]/70 tabular-nums">
											0{project.vol}
										</span>
										<span class="font-heading text-lg sm:text-xl font-medium text-[#1D1B2E]">
											{project.shortName}
										</span>
									</span>
								</button>
							{/each}
						</div>
					</div>

					<!-- Active Project Synopsis + Pill CTA -->
					<div class="mt-6 lg:mt-10 pt-5 border-t border-[#1D1B2E]/12">
						<div class="flex items-center gap-2 text-xs font-mono text-[#1D1B2E]/75 mb-2">
							<span class="font-mincho text-sm font-bold">{activeStageProject.element.kanji}</span>
							<span>{activeStageProject.element.english}</span>
							<span aria-hidden="true">·</span>
							<span>{activeStageProject.category.english}</span>
							<span aria-hidden="true">·</span>
							<span class="tabular-nums">{activeStageProject.editionDate}</span>
						</div>

						<p class="font-body text-sm sm:text-[0.95rem] text-[#1D1B2E]/85 leading-relaxed mb-5">
							{activeStageProject.tagline}
						</p>

						<div class="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onclick={() => openCaseStudy(activeStageProject)}
								class="pill-cta rounded-full bg-[#1D1B2E] text-[#FAF6F0] px-7 py-3 font-body text-sm font-medium inline-flex items-center gap-2.5 shadow-[0_18px_40px_rgba(29,27,46,0.18)] cursor-pointer whitespace-nowrap"
							>
								<span>Discover</span>
								<ArrowUpRight size={15} class="pill-arrow" />
							</button>

							<a
								href={activeStageProject.codeLink}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full bg-white/70 hover:bg-white text-[#1D1B2E] px-5 py-3 font-body text-xs font-medium inline-flex items-center gap-1.5 border border-[#1D1B2E]/12 transition-colors whitespace-nowrap"
							>
								<Github size={14} />
								<span>GitHub</span>
							</a>
						</div>
					</div>
				</div>

				<!-- Right Column: Sculpted Overlapping Stage Panel + Monumental Display Lines -->
				<div class="lg:col-span-8 relative flex flex-col items-center justify-center">
					<!-- Centered Pastel Card Panel (Foldwild §5/§7 Card Anchor) -->
					<div
						class="relative w-full max-w-xl rounded-3xl p-5 sm:p-8 transition-colors duration-700 border border-white/60 shadow-[0_24px_54px_rgba(29,27,46,0.08)]"
						style="background-color: {activeStageProject.pastel.panel};"
					>
						<!-- Back Parallax Accent Chip (Behind Title) -->
						<div
							class="hidden sm:flex items-center gap-2 absolute -top-4 left-6 z-0 rounded-2xl bg-white/85 backdrop-blur-md px-4 py-2 border border-[#1D1B2E]/8 shadow-sm transition-transform duration-300 ease-out"
							style="transform: translate3d({stageMouseX * 0.45}px, {stageMouseY * 0.45}px, 0);"
						>
							<span class="font-mono text-[0.68rem] text-[#55535F] tabular-nums">
								{getDynamicActivityRow(activeStageProject)}
							</span>
						</div>

						<!-- Overlapping Figtree 500 Two-Line Stage Title -->
						<div class="relative z-20 mb-4 pointer-events-none">
							<h3
								class="font-heading font-semibold text-[#1D1B2E] leading-[0.94] tracking-[-0.03em]"
								style="font-size: clamp(2.1rem, 4.6vw, 3.6rem);"
							>
								<span class="block">{activeStageProject.displayLines[0]}</span>
								<span class="block text-[#1D1B2E]/75">{activeStageProject.displayLines[1]}</span>
							</h3>
						</div>

						<!-- Front Visual Frame with Parallax & Ground Shadow -->
						<div
							class="relative z-10 transition-transform duration-300 ease-out"
							style="transform: translate3d({stageMouseX * 0.85}px, {stageMouseY * 0.85}px, 0);"
						>
							<button
								type="button"
								onclick={() => openCaseStudy(activeStageProject)}
								class="w-full block rounded-2xl overflow-hidden bg-[#1D1B2E] border border-[#1D1B2E]/10 shadow-[0_20px_44px_rgba(29,27,46,0.16)] cursor-pointer group focus-visible:outline-none"
								aria-label="Open case study for {activeStageProject.name}"
							>
								<div class="relative aspect-[16/10] w-full overflow-hidden">
									{#if activeStageProject.video}
										<video
											src={activeStageProject.video}
											poster={activeStageProject.image}
											autoplay
											loop
											muted
											playsinline
											class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
										></video>
									{:else}
										<img
											src={activeStageProject.image}
											alt="{activeStageProject.name} stage preview"
											referrerPolicy="no-referrer"
											class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
										/>
									{/if}
									<div
										class="absolute inset-0 bg-gradient-to-t from-[#1D1B2E]/65 via-transparent to-transparent flex items-end justify-between p-4"
									>
										<span class="font-mono text-[0.68rem] text-[#FAF6F0]/90">
											{activeStageProject.techRow}
										</span>
										<span
											class="w-9 h-9 rounded-full bg-[#FAF6F0] text-[#1D1B2E] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
										>
											<ArrowUpRight size={15} />
										</span>
									</div>
								</div>
							</button>

							<!-- Elliptical Blur Shadow -->
							<div
								class="sculpture-shadow mx-auto w-3/4 h-5 mt-4 opacity-50"
								aria-hidden="true"
							></div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- ─── Part B: Pastel Collection Cards Shelf + Filter Controls ─── -->
		<div class="mb-14">
			<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
				<div>
					<span class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#64626E] block">
						Collection Archive
					</span>
					<h3 class="font-heading text-xl sm:text-2xl font-semibold text-[#1D1B2E] mt-1">
						All Studio Editions
					</h3>
				</div>

				<!-- Interactive Category Filter Segmented Bar -->
				<div
					class="inline-flex items-center gap-1 p-1 rounded-full bg-[#1D1B2E]/6 border border-[#1D1B2E]/10 self-start sm:self-auto overflow-x-auto max-w-full"
					role="tablist"
					aria-label="Filter projects by category"
				>
					{#each categories as cat}
						{@const isActive = selectedCategory === cat}
						<button
							type="button"
							role="tab"
							aria-selected={isActive}
							onclick={() => (selectedCategory = cat)}
							class="px-4 py-1.5 rounded-full font-body text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 {isActive
								? 'bg-[#1D1B2E] text-[#FAF6F0] shadow-sm'
								: 'text-[#55535F] hover:text-[#1D1B2E]'}"
						>
							{cat}
						</button>
					{/each}
				</div>
			</div>

			<div
				class="grid grid-cols-1 md:grid-cols-2 {filteredProjects.length >= 4
					? 'xl:grid-cols-4'
					: ''} gap-5 items-stretch"
			>
				{#each filteredProjects as project (project.id)}
					<article
						id="project-card-{project.id}"
						class="magazine-card group relative rounded-3xl p-5 flex flex-col justify-between transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-2 border border-[#1D1B2E]/10 shadow-[0_14px_34px_rgba(29,27,46,0.06)] backdrop-blur-sm"
						style="background-color: {project.pastel.panel};"
					>
						<div>
							<!-- Clean Header -->
							<div class="flex items-center justify-between gap-2 mb-4">
								<span class="font-mono text-[0.68rem] text-[#1D1B2E]/70 tabular-nums">
									Vol. 0{project.vol} · {project.category.english}
								</span>
								<span
									class="font-mincho text-sm font-bold"
									style="color: {project.element.color};"
									title={project.element.english}
								>
									{project.element.kanji}
								</span>
							</div>

							<!-- Artwork Frame -->
							<div class="relative mb-4">
								<button
									type="button"
									onclick={() => openCaseStudy(project)}
									class="w-full block rounded-2xl overflow-hidden bg-[#1D1B2E] border border-[#1D1B2E]/10 shadow-[0_10px_24px_rgba(29,27,46,0.12)] cursor-pointer focus-visible:outline-none"
									aria-label="Inspect case study for {project.name}"
								>
									<div class="relative aspect-[4/3] w-full overflow-hidden">
										{#if project.video}
											<video
												src={project.video}
												poster={project.image}
												autoplay
												loop
												muted
												playsinline
												class="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
											></video>
										{:else}
											<img
												src={project.image}
												alt="{project.name} preview"
												referrerPolicy="no-referrer"
												loading="lazy"
												class="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
												onerror={(e) => {
													const img = e.currentTarget as HTMLImageElement;
													if (img && img.src !== project.thumbnail) img.src = project.thumbnail;
												}}
											/>
										{/if}
									</div>
								</button>
							</div>

							<h4 class="font-heading font-semibold text-lg text-[#1D1B2E] leading-snug">
								{project.name}
							</h4>
							<p class="font-body text-xs text-[#55535F] mt-1.5 line-clamp-2 leading-relaxed">
								{project.tagline}
							</p>
						</div>

						<!-- Bottom Strip with Foldwild Circular Arrow Badge -->
						<div
							class="mt-5 pt-3.5 border-t border-[#1D1B2E]/10 flex items-center justify-between gap-2"
						>
							<div class="min-w-0">
								<p class="font-mono text-[0.62rem] text-[#55535F] truncate">
									{project.tech.slice(0, 2).join(' · ')}
								</p>
								<p class="font-mono text-[0.6rem] text-[#64626E] tabular-nums truncate mt-0.5">
									{getDynamicActivityRow(project)}
								</p>
							</div>

							<button
								type="button"
								onclick={() => openCaseStudy(project)}
								class="w-10 h-10 rounded-full bg-[#1D1B2E] text-[#FAF6F0] flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-300 group-hover:scale-110"
								aria-label="Open {project.name} details"
							>
								<ArrowUpRight size={15} />
							</button>
						</div>
					</article>
				{/each}
			</div>
		</div>

		<!-- ─── Part C: Core Stack & Capabilities (Frosted Ivory Panel, Mobile-Slim 6-Slot Fade) ─── -->
		<div class="stencil-glass rounded-3xl p-5 sm:p-7">
			<div
				class="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#1D1B2E]/10"
			>
				<h3 class="font-heading text-sm sm:text-base font-semibold text-[#1D1B2E]">
					Core Stack &amp; Capabilities
				</h3>
				<span class="font-mono text-[0.68rem] text-[#64626E] sm:hidden tabular-nums">
					Rotating {MOBILE_SLOT_COUNT} of {skills.length}
				</span>
				<span class="hidden sm:inline-block font-mono text-[0.68rem] text-[#64626E]">
					Production Languages · Frameworks · Infrastructure
				</span>
			</div>

			<!-- Mobile: Sleek 6-slot rotating crossfade grid -->
			<div class="grid grid-cols-2 gap-2 sm:hidden" aria-label="Core skills rotating display">
				{#each mobileSlots as skillIndex, slotIdx (slotIdx)}
					{@const isFading = fadingSlot === slotIdx}
					<div
						class="flex items-center justify-between rounded-xl bg-white/85 border border-[#1D1B2E]/10 px-3 py-2.5 text-xs font-mono font-medium text-[#1D1B2E] select-none transition-all duration-300 {isFading
							? 'opacity-0 translate-y-1'
							: 'opacity-100 translate-y-0'}"
					>
						<span class="truncate">{skills[skillIndex]}</span>
						<span class="font-mono text-[0.58rem] text-[#64626E] ml-1.5 shrink-0 tabular-nums">
							{(skillIndex + 1).toString().padStart(2, '0')}
						</span>
					</div>
				{/each}
			</div>

			<!-- Desktop: Structured 6-Column Index Grid -->
			<div
				class="hidden sm:grid grid-cols-3 md:grid-cols-6 gap-2.5"
				aria-label="Core technical skills"
			>
				{#each skills as skill, idx}
					<div
						class="flex items-baseline justify-between gap-2 rounded-xl bg-white/75 border border-[#1D1B2E]/8 px-3 py-2.5 transition-colors hover:bg-white hover:border-[#1D1B2E]/25"
					>
						<span class="font-body text-xs font-medium text-[#1D1B2E] truncate">{skill}</span>
						<span class="font-mono text-[0.58rem] text-[#64626E] tabular-nums shrink-0">
							{(idx + 1).toString().padStart(2, '0')}
						</span>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<!-- ─── Foldwild §7 Product Page Modal / Case Study Drawer ─── -->
	{#if activeCaseStudy}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="fixed inset-0 z-50 bg-[#1D1B2E]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 lg:p-10"
			onclick={closeCaseStudy}
		>
			<div
				class="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FBFAF8] border border-[#1D1B2E]/15 shadow-[0_32px_90px_rgba(29,27,46,0.28)]"
				role="dialog"
				aria-modal="true"
				aria-label="{activeCaseStudy.name} Case Study"
				tabindex="-1"
				onclick={(e) => e.stopPropagation()}
				onkeydown={(e) => {
					if (e.key === 'Escape') closeCaseStudy();
				}}
			>
				<!-- Top Pastel Card Hero Band (Foldwild §7 Hero) -->
				<div
					class="p-5 sm:p-8 lg:p-10 transition-colors duration-500"
					style="background-color: {activeCaseStudy.pastel.bg};"
				>
					<div class="flex items-start justify-between gap-4 mb-6">
						<div>
							<div class="flex flex-wrap items-center gap-2 font-mono text-xs text-[#1D1B2E]/75">
								<span class="font-semibold">
									Edition 0{activeCaseStudy.vol} · {activeCaseStudy.element.kanji}
									{activeCaseStudy.element.english}
								</span>
								<span aria-hidden="true">·</span>
								<span>{activeCaseStudy.category.english}</span>
								<span aria-hidden="true">·</span>
								<span class="tabular-nums">{activeCaseStudy.editionDate}</span>
							</div>
							<h3
								class="font-heading font-semibold text-3xl sm:text-4xl text-[#1D1B2E] tracking-[-0.02em] mt-2"
							>
								{activeCaseStudy.name}
							</h3>
							{#if activeCaseStudy.role}
								<p class="font-body text-sm text-[#1D1B2E]/80 mt-1">
									{activeCaseStudy.role}
								</p>
							{/if}
						</div>

						<button
							type="button"
							onclick={closeCaseStudy}
							class="w-11 h-11 rounded-full flex items-center justify-center bg-[#1D1B2E] text-[#FAF6F0] hover:scale-105 transition-transform cursor-pointer shrink-0"
							aria-label="Close case study"
						>
							<X size={18} />
						</button>
					</div>

					<!-- Centered Pastel Card Panel with Media -->
					<div
						class="rounded-2xl p-4 sm:p-6 border border-white/60 shadow-[0_20px_50px_rgba(29,27,46,0.1)]"
						style="background-color: {activeCaseStudy.pastel.panel};"
					>
						<div class="rounded-xl overflow-hidden bg-[#1D1B2E] shadow-md">
							{#if activeCaseStudy.video && activeMediaIndex === 0}
								<video
									src={activeCaseStudy.video}
									poster={activeCaseStudy.image}
									controls
									autoplay
									loop
									muted
									playsinline
									class="w-full max-h-[380px] object-cover"
								></video>
							{:else}
								{@const gallery = activeCaseStudy.gallery || [activeCaseStudy.image]}
								<img
									src={gallery[activeMediaIndex] || activeCaseStudy.image}
									alt="{activeCaseStudy.name} screen {activeMediaIndex + 1}"
									referrerPolicy="no-referrer"
									class="w-full max-h-[380px] object-cover"
								/>
							{/if}
						</div>

						<!-- Multi-Screen Switcher -->
						{#if (activeCaseStudy.gallery && activeCaseStudy.gallery.length > 1) || activeCaseStudy.video}
							{@const gallery = activeCaseStudy.gallery || [activeCaseStudy.image]}
							<div class="flex flex-wrap items-center gap-2 mt-4">
								{#each gallery as _mediaSrc, idx}
									<button
										type="button"
										onclick={() => (activeMediaIndex = idx)}
										class="px-4 py-1.5 rounded-full font-body text-xs font-medium transition-colors cursor-pointer whitespace-nowrap {activeMediaIndex ===
										idx
											? 'bg-[#1D1B2E] text-[#FAF6F0]'
											: 'bg-white/75 text-[#1D1B2E] hover:bg-white'}"
									>
										{#if activeCaseStudy.video && idx === 0}
											Motion Reel
										{:else}
											View 0{idx + 1}
										{/if}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				</div>

				<!-- Inside the Build Section (Foldwild §7 Info + Outcome) -->
				<div class="p-6 sm:p-8 lg:p-10 space-y-8">
					<div class="grid grid-cols-1 md:grid-cols-12 gap-8">
						<div class="md:col-span-7 space-y-5">
							<div>
								<h4 class="font-mono text-xs uppercase tracking-wider text-[#64626E] mb-2">
									Overview
								</h4>
								<p class="font-body text-[0.98rem] text-[#1D1B2E] leading-[1.75]">
									{activeCaseStudy.description}
								</p>
							</div>

							{#if activeCaseStudy.architectureNotes && activeCaseStudy.architectureNotes.length > 0}
								<div>
									<h4 class="font-mono text-xs uppercase tracking-wider text-[#64626E] mb-3">
										Inside the Build
									</h4>
									<ul class="space-y-2.5">
										{#each activeCaseStudy.architectureNotes as note}
											<li
												class="font-body text-sm text-[#55535F] leading-relaxed flex items-start gap-2.5"
											>
												<span class="font-mono text-xs text-[#1D1B2E] mt-0.5 shrink-0">—</span>
												<span>{note}</span>
											</li>
										{/each}
									</ul>
								</div>
							{/if}
						</div>

						<div class="md:col-span-5 space-y-5 md:border-l border-[#1D1B2E]/10 md:pl-7">
							{#if activeCaseStudy.metrics}
								<div
									class="p-4 rounded-2xl border border-[#1D1B2E]/10"
									style="background-color: {activeCaseStudy.pastel.panel};"
								>
									<span
										class="font-mono text-[0.65rem] uppercase tracking-wider text-[#55535F] block mb-1"
									>
										Measured Outcome
									</span>
									<span class="font-heading text-base font-semibold text-[#1D1B2E] tabular-nums">
										{activeCaseStudy.metrics}
									</span>
								</div>
							{/if}

							<div class="space-y-3 text-xs">
								<div>
									<span
										class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block"
									>
										Stack
									</span>
									<span class="font-body text-sm text-[#1D1B2E] font-medium">
										{activeCaseStudy.techRow}
									</span>
								</div>
								<div>
									<span
										class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block"
									>
										Activity
									</span>
									<span class="font-mono text-xs text-[#55535F] tabular-nums">
										{getDynamicActivityRow(activeCaseStudy)}
									</span>
								</div>
								<div>
									<span
										class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block"
									>
										Release History
									</span>
									<span class="font-mono text-xs text-[#55535F] tabular-nums">
										{activeCaseStudy.commitsRow}
									</span>
								</div>
							</div>

							<!-- Action Pills -->
							<div class="pt-2 flex flex-wrap gap-3">
								<a
									href={activeCaseStudy.liveLink}
									target="_blank"
									rel="noopener noreferrer"
									class="pill-cta flex-1 min-w-[130px] rounded-full font-body font-medium text-[#FAF6F0] bg-[#1D1B2E] text-xs px-5 py-3 text-center inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
								>
									<span>Live Demo</span>
									<ExternalLink size={12} />
								</a>
								<a
									href={activeCaseStudy.codeLink}
									target="_blank"
									rel="noopener noreferrer"
									class="pill-cta flex-1 min-w-[130px] rounded-full font-body font-medium text-[#1D1B2E] border border-[#1D1B2E]/25 bg-white hover:bg-[#1D1B2E]/5 text-xs px-5 py-3 text-center inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
								>
									<Github size={12} />
									<span>Repository</span>
								</a>
							</div>
						</div>
					</div>

					<!-- Bottom Shelf: Other Editions (Foldwild §7.5 Cards) -->
					<div class="pt-6 border-t border-[#1D1B2E]/10">
						<p class="font-mono text-xs uppercase tracking-wider text-[#64626E] mb-4">
							More Studio Editions
						</p>
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
							{#each otherProjects as item}
								<button
									type="button"
									onclick={() => openCaseStudy(item)}
									class="group text-left p-4 rounded-2xl border border-[#1D1B2E]/8 transition-transform duration-300 hover:-translate-y-1 cursor-pointer flex items-center justify-between gap-3"
									style="background-color: {item.pastel.panel};"
								>
									<div class="min-w-0">
										<span class="font-mono text-[0.6rem] text-[#55535F] block tabular-nums">
											Vol. 0{item.vol}
										</span>
										<span class="font-heading text-sm font-semibold text-[#1D1B2E] block truncate">
											{item.name}
										</span>
									</div>
									<span
										class="w-8 h-8 rounded-full bg-[#1D1B2E] text-[#FAF6F0] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
									>
										<ArrowUpRight size={13} />
									</span>
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</section>
