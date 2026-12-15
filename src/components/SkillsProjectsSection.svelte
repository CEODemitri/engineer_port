<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { PORTFOLIO_CONTENT, type ProjectItem } from '$lib/constants';
	import { ExternalLink, Github, ArrowUpRight, X } from './icons';

	const skills = PORTFOLIO_CONTENT.skills;
	const projects = PORTFOLIO_CONTENT.projects;

	const categories = ['All', 'UI', 'Design', 'Web', 'Software'] as const;
	type CategoryFilter = (typeof categories)[number];

	let selectedCategory = $state<CategoryFilter>('All');
	let activeCaseStudy = $state<ProjectItem | null>(null);
	let activeMediaIndex = $state(0);

	// Filtered studio projects
	let filteredProjects = $derived(
		selectedCategory === 'All'
			? projects
			: projects.filter((p) => p.category.english === selectedCategory)
	);

	// Mobile lightweight display: active subset with smooth randomized transitions
	const MOBILE_SLOT_COUNT = 6;
	let mobileSlots = $state<number[]>([0, 1, 2, 3, 4, 5]);
	let fadingSlot = $state<number | null>(null);
	let slotTimer: ReturnType<typeof setInterval> | null = null;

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

	function openCaseStudy(project: ProjectItem) {
		activeCaseStudy = project;
		activeMediaIndex = 0;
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
		}
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('open-project-case-study', handleExternalOpen);
			window.removeEventListener('keydown', handleGlobalKeyDown);
		}
		if (slotTimer) clearInterval(slotTimer);
	});
</script>

<section
	id="skills-projects"
	data-section="03"
	class="snap-section relative min-h-screen min-h-dvh w-full flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-16 sm:py-20 lg:py-24 z-10 bg-transparent border-t border-[#E5E5E5]/70"
	aria-label="Skills and Featured Work"
>
	<div class="max-w-6xl w-full mx-auto">
		<!-- Editorial Chapter Header -->
		<div
			class="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-10"
		>
			<span class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#555555]">
				03 · Capabilities &amp; Production Work
			</span>
			<span
				class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#777777] tabular-nums"
			>
				{skills.length} Technologies · 04 Studio Editions
			</span>
		</div>

		<!-- Section Display Heading -->
		<div class="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
			<div>
				<h2
					class="font-heading text-[#000000] tracking-[-0.015em] uppercase leading-[1.08]"
					style="font-size: clamp(1.75rem, 3.6vw, 2.5rem); text-wrap: balance;"
				>
					Engineering Discipline &amp; Shipped Editions
				</h2>
				<p class="font-body text-sm sm:text-base text-[#555555] mt-2.5 max-w-2xl">
					Select any volume cover to inspect multi-screen architecture previews, technical
					tradeoffs, and live repository specifications.
				</p>
			</div>
		</div>

		<!-- ─── Subsection 1: Core Stack & Capabilities (Frosted Stencil Panel) ─── -->
		<div class="mb-12 sm:mb-14 relative">
			<div class="stencil-glass p-4 sm:p-6">
				<div class="flex items-center justify-between border-b border-[#EAEAEA] pb-3 mb-4">
					<h3 class="font-heading text-xs sm:text-sm text-[#111111] uppercase tracking-wider">
						Core Stack &amp; Capabilities
					</h3>
					<span
						class="font-mono text-[0.65rem] text-[#666666] uppercase tracking-wider sm:hidden tabular-nums"
					>
						Rotating {MOBILE_SLOT_COUNT} of {skills.length}
					</span>
					<span
						class="hidden sm:inline-block font-mono text-[0.65rem] text-[#666666] uppercase tracking-wider"
					>
						Production Languages · Frameworks · Infrastructure
					</span>
				</div>

				<!-- Mobile View: Sleek 6-slot rotating fade grid (prevents chunky stack on mobile) -->
				<div class="grid grid-cols-2 gap-2 sm:hidden" aria-label="Core skills rotating display">
					{#each mobileSlots as skillIndex, slotIdx (slotIdx)}
						{@const isFading = fadingSlot === slotIdx}
						<div
							class="relative flex items-center justify-between bg-white/75 border border-[#E5E5E5] px-3 py-2.5 text-xs font-mono font-medium text-[#111111] select-none transition-all duration-300 {isFading
								? 'opacity-0 translate-y-1 border-[#B76E79]'
								: 'opacity-100 translate-y-0 border-[#E5E5E5]'}"
						>
							<span class="truncate">{skills[skillIndex]}</span>
							<span class="font-mono text-[0.58rem] text-[#888888] ml-1.5 shrink-0 tabular-nums">
								{(skillIndex + 1).toString().padStart(2, '0')}
							</span>
						</div>
					{/each}
				</div>

				<!-- Desktop View: Structured Swiss Typographic Grid (Zero cluttered pill scatter) -->
				<div
					class="hidden sm:grid sm:grid-cols-3 md:grid-cols-6 gap-x-6 gap-y-2.5"
					aria-label="Technical skills list"
				>
					{#each skills as skill, idx}
						<div
							class="group flex items-baseline justify-between py-1.5 border-b border-[#EFEFEF] hover:border-[#8A4650] transition-colors duration-150"
						>
							<span
								class="font-body text-[0.82rem] font-medium text-[#222222] group-hover:text-[#000000]"
							>
								{skill}
							</span>
							<span
								class="font-mono text-[0.6rem] text-[#999999] group-hover:text-[#8A4650] tabular-nums transition-colors"
							>
								{(idx + 1).toString().padStart(2, '0')}
							</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- ─── Subsection 2: Upgraded Japanese Element Studio Grid ─── -->
		<div>
			<!-- Studio Header + Interactive Category Filter Bar -->
			<div
				class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 pb-3 border-b border-[#E5E5E5]"
			>
				<div>
					<h3 class="font-heading text-xs sm:text-sm text-[#000000] uppercase tracking-wider">
						Featured Japanese Element Editions
					</h3>
					<span
						class="font-mono text-[0.65rem] text-[#666666] uppercase tracking-wider block mt-0.5 tabular-nums"
					>
						Showing {filteredProjects.length.toString().padStart(2, '0')} of 04 Volumes
					</span>
				</div>

				<!-- Functional Segmented Filter Controls -->
				<div
					class="inline-flex flex-wrap items-center bg-white/75 backdrop-blur-sm border border-[#E5E5E5] p-1 gap-1 self-start sm:self-auto"
					role="group"
					aria-label="Filter projects by discipline"
				>
					{#each categories as category}
						{@const isActive = selectedCategory === category}
						<button
							type="button"
							onclick={() => (selectedCategory = category)}
							class="px-3 py-1.5 text-[0.68rem] font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 min-h-[34px] {isActive
								? 'bg-[#000000] text-white font-semibold'
								: 'bg-transparent text-[#555555] hover:text-[#000000] hover:bg-black/5'}"
							aria-pressed={isActive}
						>
							{category}
						</button>
					{/each}
				</div>
			</div>

			<!-- Tighter, Cohesive Studio Grid -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
				{#each filteredProjects as project (project.id)}
					<div data-id={project.id} class="project-card-wrapper relative flex flex-col">
						<!-- Tactile Stepped Stencil Layer Behind Card -->
						<div
							class="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 stencil-plate -z-10 hidden sm:block"
							aria-hidden="true"
						></div>

						<!-- Editorial Magazine Cover Card (Frosted Stencil Framing) -->
						<article
							id="project-card-{project.id}"
							class="spec-card magazine-card flex flex-col w-full h-full relative select-none transition-all duration-200 hover:border-[#B76E79] hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.035)] group"
						>
							<!-- Top Header Strip: LIVELEARNLOVE + Japanese Element -->
							<header
								class="px-5 py-3.5 bg-white/80 flex items-start justify-between border-b border-[#EAEAEA] relative z-10"
							>
								<div>
									<h4
										class="font-mono text-[0.62rem] font-normal text-[#6B6B6B] tracking-[0.16em] uppercase leading-none"
									>
										LIVELEARNLOVE
									</h4>
									<div class="flex items-center gap-2 mt-1.5">
										<span
											class="font-mincho text-xs font-semibold tracking-widest leading-none"
											style="color: {project.element.color};"
											title="Element: {project.element.english}"
										>
											{project.element.kanji}
										</span>
										<span class="font-mono text-[0.62rem] text-[#777777] uppercase tracking-wider">
											{project.element.english}
										</span>
									</div>
								</div>

								<!-- Volume Number & Edition Date -->
								<div class="text-right flex flex-col items-end leading-none">
									<div class="flex items-baseline gap-0.5">
										<span class="font-mincho italic text-xs text-[#7A3E4E] font-medium">
											vol.
										</span>
										<span
											class="font-mincho text-2xl sm:text-3xl font-bold text-[#7A3E4E] leading-none tracking-tighter tabular-nums"
										>
											{project.vol}
										</span>
									</div>
									<span
										class="font-mono text-[0.6rem] text-[#777777] tracking-wider mt-1 block tabular-nums"
									>
										{project.editionDate}
									</span>
								</div>
							</header>

							<!-- Middle Visual Area: Interactive Trigger for Case Study Drawer -->
							<div class="relative w-full aspect-[16/10] bg-[#1E293B] overflow-hidden group/media">
								{#if project.video}
									<video
										src={project.video}
										poster={project.image}
										autoplay
										loop
										muted
										playsinline
										class="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-700"
									></video>
								{:else}
									<img
										src={project.image}
										alt="{project.name} preview"
										referrerPolicy="no-referrer"
										class="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-700"
										loading="lazy"
										onerror={(e) => {
											const img = e.currentTarget as HTMLImageElement;
											if (img && img.src !== project.thumbnail) img.src = project.thumbnail;
										}}
									/>
								{/if}

								<!-- Element-Tinted Frosted Glass Pane (Dissolves smoothly on hover) -->
								<div
									class="element-glass-overlay absolute inset-0 z-10 pointer-events-none"
									style="background: linear-gradient(135deg, {project.element
										.glassRgba} 0%, rgba(15, 23, 42, 0.32) 100%);
									       box-shadow: inset 0 1px 1.5px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.25);"
								>
									<div
										class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.08] to-transparent pointer-events-none"
									></div>
								</div>

								<!-- Native button trigger over media pane -->
								<button
									type="button"
									onclick={() => openCaseStudy(project)}
									aria-label="Inspect case study for {project.name}"
									class="absolute inset-0 z-[15] cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8A4650]"
								>
									<span class="sr-only">Inspect case study for {project.name}</span>
								</button>

								<!-- Vertical Japanese Script -->
								<div
									class="absolute top-3 right-3 z-20 writing-vertical-rl font-mincho text-white text-xs sm:text-sm tracking-[0.2em] font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] select-none pointer-events-none opacity-95"
								>
									{project.element.verticalPhrase}
								</div>

								<!-- Lower Contrast Scrim Strip -->
								<div
									class="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black/90 via-black/75 to-black/45 text-white px-4 py-2.5 flex items-center justify-between border-t border-white/10"
								>
									<div class="pr-3 min-w-0">
										<p
											class="font-heading text-xs sm:text-[0.8rem] uppercase tracking-wider text-white truncate"
										>
											{project.name}
										</p>
										<p class="font-body text-[0.68rem] text-[#DDDDDD] truncate">
											{project.tagline}
										</p>
									</div>
									<div class="flex items-center gap-1.5 shrink-0">
										{#if project.liveLink}
											<a
												href={project.liveLink}
												target="_blank"
												rel="noopener noreferrer"
												aria-label="Open live demo of {project.name}"
												class="w-7 h-7 flex items-center justify-center bg-white/15 hover:bg-[#4682B4] text-white transition-colors duration-150 cursor-pointer"
												title="Live Project Demo"
											>
												<ExternalLink size={12} />
											</a>
										{/if}
										{#if project.codeLink}
											<a
												href={project.codeLink}
												target="_blank"
												rel="noopener noreferrer"
												aria-label="Open source code of {project.name}"
												class="w-7 h-7 flex items-center justify-center bg-white/15 hover:bg-[#4682B4] text-white transition-colors duration-150 cursor-pointer"
												title="View Repository"
											>
												<Github size={12} />
											</a>
										{/if}
									</div>
								</div>
							</div>

							<!-- Bottom Editorial Metadata Block -->
							<div
								class="p-5 bg-white/75 flex flex-col justify-between flex-1 border-t border-[#EAEAEA]"
							>
								<div>
									<div class="flex items-baseline justify-between gap-2 mb-3">
										<h5
											class="font-mincho text-2xl font-bold text-[#2B181E] tracking-tight leading-none select-none"
											title="{project.category.english} Category"
										>
											{project.category.kanji}
										</h5>
										<span class="font-mono text-[0.62rem] uppercase tracking-wider text-[#666666]">
											{project.category.english} Edition
										</span>
									</div>

									<div
										class="space-y-1.5 border-t border-[#EAEAEA] pt-3 font-body text-[0.76rem] text-[#333333] leading-snug"
									>
										<div class="flex items-baseline gap-2">
											<span
												class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] min-w-[60px] shrink-0 font-medium"
											>
												Stack
											</span>
											<span class="text-[#111111] font-medium leading-snug">
												{project.techRow}
											</span>
										</div>

										<div class="flex items-baseline gap-2">
											<span
												class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] min-w-[60px] shrink-0 font-medium"
											>
												Commits
											</span>
											<span class="text-[#444444] leading-snug tabular-nums">
												{project.commitsRow}
											</span>
										</div>

										<div class="flex items-baseline gap-2">
											<span
												class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] min-w-[60px] shrink-0 font-medium"
											>
												Timeline
											</span>
											<span class="text-[#444444] leading-snug tabular-nums">
												{getDynamicActivityRow(project)}
											</span>
										</div>
									</div>
								</div>

								<!-- Clean Action Bar -->
								<div
									class="mt-4 pt-3 border-t border-[#EAEAEA] flex items-center justify-between gap-3"
								>
									<button
										type="button"
										onclick={() => openCaseStudy(project)}
										class="font-mono text-[0.68rem] font-semibold text-[#8A4650] hover:text-[#111111] uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap py-1"
									>
										<span>Inspect Case Study</span>
										<ArrowUpRight size={12} />
									</button>

									<div class="flex items-center gap-4 shrink-0">
										<a
											href={project.liveLink}
											target="_blank"
											rel="noopener noreferrer"
											class="font-mono text-[0.66rem] text-[#4682B4] hover:underline uppercase inline-flex items-center gap-1 whitespace-nowrap"
										>
											<span>Demo</span>
											<ExternalLink size={10} />
										</a>
										<a
											href={project.codeLink}
											target="_blank"
											rel="noopener noreferrer"
											class="font-mono text-[0.66rem] text-[#4682B4] hover:underline uppercase inline-flex items-center gap-1 whitespace-nowrap"
										>
											<span>Repo</span>
											<Github size={10} />
										</a>
									</div>
								</div>
							</div>
						</article>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<!-- ─── Interactive Editorial Case Study Drawer / Lightbox ─── -->
	{#if activeCaseStudy}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 lg:p-10"
			onclick={closeCaseStudy}
		>
			<div
				class="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-md border border-[#D4D4D8] shadow-[0_24px_64px_rgba(0,0,0,0.18)] p-5 sm:p-8"
				role="dialog"
				aria-modal="true"
				aria-label="{activeCaseStudy.name} Case Study"
				tabindex="-1"
				onclick={(e) => e.stopPropagation()}
				onkeydown={(e) => {
					if (e.key === 'Escape') closeCaseStudy();
				}}
			>
				<!-- Modal Header -->
				<div class="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
					<div>
						<div
							class="flex flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase tracking-wider text-[#666666]"
						>
							<span class="font-semibold" style="color: {activeCaseStudy.element.color};">
								Vol. 0{activeCaseStudy.vol} · {activeCaseStudy.element.kanji}
								{activeCaseStudy.element.english}
							</span>
							<span aria-hidden="true">·</span>
							<span>{activeCaseStudy.category.english} Edition</span>
							<span aria-hidden="true">·</span>
							<span class="tabular-nums">{activeCaseStudy.editionDate}</span>
						</div>
						<h3
							class="font-heading text-2xl sm:text-3xl text-[#000000] uppercase tracking-tight mt-1.5"
						>
							{activeCaseStudy.name}
						</h3>
						{#if activeCaseStudy.role}
							<p class="font-body text-xs sm:text-sm text-[#555555] mt-1">
								{activeCaseStudy.role}
							</p>
						{/if}
					</div>

					<button
						type="button"
						onclick={closeCaseStudy}
						class="w-11 h-11 flex items-center justify-center border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#000000] hover:bg-[#000000] hover:text-white transition-colors cursor-pointer shrink-0"
						aria-label="Close case study"
					>
						<X size={20} />
					</button>
				</div>

				<!-- Media Showcase Viewport -->
				<div class="border border-[#E5E5E5] bg-[#111114] overflow-hidden mb-4">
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

				<!-- Multi-Screen Media Switcher -->
				{#if (activeCaseStudy.gallery && activeCaseStudy.gallery.length > 1) || activeCaseStudy.video}
					{@const gallery = activeCaseStudy.gallery || [activeCaseStudy.image]}
					<div class="flex flex-wrap items-center gap-2 mb-6">
						{#each gallery as _mediaSrc, idx}
							<button
								type="button"
								onclick={() => (activeMediaIndex = idx)}
								class="px-3 py-1.5 font-mono text-[0.66rem] uppercase tracking-wider border transition-colors cursor-pointer whitespace-nowrap {activeMediaIndex ===
								idx
									? 'border-[#000000] bg-[#000000] text-white'
									: 'border-[#E5E5E5] bg-white text-[#555555] hover:border-[#8A4650] hover:text-[#000000]'}"
							>
								{#if activeCaseStudy.video && idx === 0}
									Reel Preview
								{:else}
									View 0{idx + 1}
								{/if}
							</button>
						{/each}
					</div>
				{/if}

				<!-- Editorial Breakdown Grid -->
				<div class="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 border-t border-[#EAEAEA]">
					<div class="md:col-span-7 space-y-4">
						<div>
							<h4 class="font-mono text-[0.68rem] uppercase tracking-wider text-[#666666] mb-1.5">
								Overview
							</h4>
							<p class="font-body text-sm sm:text-[0.95rem] text-[#222222] leading-relaxed">
								{activeCaseStudy.description}
							</p>
						</div>

						{#if activeCaseStudy.architectureNotes && activeCaseStudy.architectureNotes.length > 0}
							<div>
								<h4 class="font-mono text-[0.68rem] uppercase tracking-wider text-[#666666] mb-2">
									Engineering Highlights
								</h4>
								<ul class="space-y-2">
									{#each activeCaseStudy.architectureNotes as note}
										<li
											class="font-body text-sm text-[#444444] leading-relaxed flex items-start gap-2.5"
										>
											<span class="font-mono text-xs text-[#8A4650] mt-0.5 shrink-0">—</span>
											<span>{note}</span>
										</li>
									{/each}
								</ul>
							</div>
						{/if}
					</div>

					<div
						class="md:col-span-5 space-y-4 border-t md:border-t-0 md:border-l border-[#EAEAEA] pt-4 md:pt-0 md:pl-6"
					>
						{#if activeCaseStudy.metrics}
							<div class="p-3.5 bg-[#FAFAFC] border border-[#E5E5E5]">
								<span
									class="font-mono text-[0.6rem] uppercase tracking-wider text-[#666666] block mb-1"
								>
									Measured Outcome
								</span>
								<span class="font-body text-sm font-semibold text-[#111111] tabular-nums">
									{activeCaseStudy.metrics}
								</span>
							</div>
						{/if}

						<div class="space-y-2 text-xs">
							<div>
								<span class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] block">
									Stack
								</span>
								<span class="font-body text-sm text-[#111111] font-medium">
									{activeCaseStudy.techRow}
								</span>
							</div>
							<div>
								<span class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] block">
									Activity
								</span>
								<span class="font-mono text-xs text-[#444444] tabular-nums">
									{getDynamicActivityRow(activeCaseStudy)}
								</span>
							</div>
							<div>
								<span class="font-mono text-[0.6rem] uppercase tracking-wider text-[#777777] block">
									Release History
								</span>
								<span class="font-mono text-xs text-[#444444] tabular-nums">
									{activeCaseStudy.commitsRow}
								</span>
							</div>
						</div>

						<!-- Modal Action Buttons -->
						<div class="pt-3 flex flex-wrap gap-3">
							<a
								href={activeCaseStudy.liveLink}
								target="_blank"
								rel="noopener noreferrer"
								class="flex-1 min-w-[130px] font-body font-semibold text-white bg-[#000000] hover:bg-[#4682B4] text-[0.72rem] tracking-[0.1em] uppercase px-4 py-3 text-center inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
							>
								<span>Live Demo</span>
								<ExternalLink size={12} />
							</a>
							<a
								href={activeCaseStudy.codeLink}
								target="_blank"
								rel="noopener noreferrer"
								class="flex-1 min-w-[130px] font-body font-semibold text-[#111111] border border-[#111111] hover:bg-[#111111] hover:text-white text-[0.72rem] tracking-[0.1em] uppercase px-4 py-3 text-center inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
							>
								<span>Repository</span>
								<Github size={12} />
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</section>
