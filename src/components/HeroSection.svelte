<script lang="ts">
	import { onMount, onDestroy, tick } from 'svelte';
	import { PORTFOLIO_CONTENT } from '$lib/constants';
	import { ArrowUpRight } from './icons';

	let h1El = $state<HTMLElement | null>(null);
	let h2El = $state<HTMLElement | null>(null);
	let halloEl = $state<HTMLElement | null>(null);
	let measureSpan = $state<HTMLElement | null>(null);
	let halloMeasureSpan = $state<HTMLElement | null>(null);
	let letterSpacing = $state('0.285em');
	let halloLetterSpacing = $state('0.4em');

	const projects = PORTFOLIO_CONTENT.projects;
	let activeStageIndex = $state(0);
	let stagePaused = $state(false);
	let stageProgress = $state(0);
	let parallaxX = $state(0);
	let parallaxY = $state(0);

	let activeProject = $derived(projects[activeStageIndex]);

	function getGermanGreeting(hour: number = new Date().getHours()): string {
		if (hour >= 5 && hour < 12) {
			return 'GUTEN MORGEN ICH BIN';
		} else if (hour >= 12 && hour < 18) {
			return 'GUTEN TAG ICH BIN';
		} else if (hour >= 18 && hour < 22) {
			return 'GUTEN ABEND ICH BIN';
		} else {
			return 'GUTE NACHT ICH BIN';
		}
	}

	let greeting = $state(getGermanGreeting());
	let resizeObserver: ResizeObserver | null = null;
	let greetingInterval: ReturnType<typeof setInterval> | null = null;
	let stageTimer: ReturnType<typeof setInterval> | null = null;

	function syncWidth() {
		if (h1El && measureSpan) {
			const targetWidth = h1El.getBoundingClientRect().width;
			const baseWidth = measureSpan.getBoundingClientRect().width;

			if (targetWidth > 0 && baseWidth > 0) {
				const spacingPx = Math.max(0, (targetWidth - baseWidth) / 5);
				letterSpacing = `${spacingPx.toFixed(2)}px`;
				if (h2El) {
					h2El.style.letterSpacing = letterSpacing;
					h2El.style.marginRight = `-${letterSpacing}`;
				}
			}
		}

		if (halloMeasureSpan && h1El) {
			const targetWidth = h1El.getBoundingClientRect().width;
			const baseHalloWidth = halloMeasureSpan.getBoundingClientRect().width;

			if (targetWidth > 0 && baseHalloWidth > 0) {
				const gaps = Math.max(1, greeting.length - 1);
				const spacingPx = Math.max(0, (targetWidth - baseHalloWidth) / gaps);
				halloLetterSpacing = `${spacingPx.toFixed(2)}px`;

				if (halloEl) {
					halloEl.style.letterSpacing = halloLetterSpacing;
					halloEl.style.marginRight = `-${halloLetterSpacing}`;
					halloEl.style.transform = 'translateX(0px)';
				}
			}
		}
	}

	async function updateGreeting() {
		const nextGreeting = getGermanGreeting();
		if (nextGreeting !== greeting) {
			greeting = nextGreeting;
			await tick();
			syncWidth();
		}
	}

	onMount(() => {
		if (typeof window !== 'undefined') {
			updateGreeting();
			syncWidth();

			greetingInterval = setInterval(updateGreeting, 60_000);

			if (document.fonts) {
				document.fonts.ready.then(() => {
					syncWidth();
				});
			}

			if (typeof ResizeObserver !== 'undefined' && h1El) {
				resizeObserver = new ResizeObserver(() => {
					syncWidth();
				});
				resizeObserver.observe(h1El);
			}

			window.addEventListener('resize', syncWidth);

			// Gentle Foldwild-inspired autoplay timer for the hero stage preview
			const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			if (!prefersReduced) {
				stageTimer = setInterval(() => {
					if (stagePaused) return;
					stageProgress += 2;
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
			window.removeEventListener('resize', syncWidth);
		}
		if (greetingInterval) clearInterval(greetingInterval);
		if (stageTimer) clearInterval(stageTimer);
		if (resizeObserver) resizeObserver.disconnect();
	});

	let mouseX = $state(50);
	let mouseY = $state(50);
	let isHovering = $state(false);

	function handleMouseMove(e: MouseEvent) {
		const target = e.currentTarget as HTMLElement;
		if (!target) return;
		const rect = target.getBoundingClientRect();
		mouseX = Math.round(((e.clientX - rect.left) / rect.width) * 100);
		mouseY = Math.round(((e.clientY - rect.top) / rect.height) * 100);
		isHovering = true;
	}

	function handleMouseLeave() {
		isHovering = false;
	}

	let contactMouseX = $state(50);
	let contactMouseY = $state(50);
	let isContactHovering = $state(false);

	function handleContactMouseMove(e: MouseEvent) {
		const target = e.currentTarget as HTMLElement;
		if (!target) return;
		const rect = target.getBoundingClientRect();
		contactMouseX = Math.round(((e.clientX - rect.left) / rect.width) * 100);
		contactMouseY = Math.round(((e.clientY - rect.top) / rect.height) * 100);
		isContactHovering = true;
	}

	function handleContactMouseLeave() {
		isContactHovering = false;
	}

	function handleStageMouseMove(e: MouseEvent) {
		const target = e.currentTarget as HTMLElement;
		if (!target) return;
		const rect = target.getBoundingClientRect();
		const nx = (e.clientX - rect.left) / rect.width - 0.5;
		const ny = (e.clientY - rect.top) / rect.height - 0.5;
		parallaxX = nx * 16;
		parallaxY = ny * 14;
	}

	function handleStageMouseLeave() {
		parallaxX = 0;
		parallaxY = 0;
		stagePaused = false;
	}

	function selectStageSlide(idx: number) {
		activeStageIndex = idx;
		stageProgress = 0;
	}

	function scrollToSection(e: MouseEvent, id: string) {
		const target = document.querySelector(id);
		if (target) {
			e.preventDefault();
			target.scrollIntoView({ behavior: 'smooth', block: 'start' });
			try {
				history.pushState(null, '', id);
			} catch {
				// Fallback for restricted frame contexts
			}
		}
	}

	function openProjectFromIndex(projectId: number) {
		const projectsSection = document.querySelector('#skills-projects');
		if (projectsSection) {
			projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
		window.dispatchEvent(new CustomEvent('open-project-case-study', { detail: { projectId } }));
	}
</script>

<section
	id="home"
	data-section="01"
	class="snap-section relative flex min-h-screen min-h-dvh w-full select-none flex-col justify-between px-5 pt-24 pb-8 sm:px-10 lg:px-16 lg:pt-28 lg:pb-10 z-10 overflow-hidden"
	aria-label="Hero Introduction"
>
	<!-- Soft Ambient Pastel Corner Aura (Letting 3D Honeycomb show cleanly across entire canvas) -->
	<div
		class="pointer-events-none absolute -top-28 -right-24 w-[520px] h-[520px] rounded-full -z-10 transition-colors duration-1000 blur-[90px] opacity-55"
		style="background-color: {activeProject.pastel.bg};"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute -bottom-32 -left-24 w-[440px] h-[440px] rounded-full -z-10 bg-[#BEE5D3] blur-[95px] opacity-35"
		aria-hidden="true"
	></div>

	<!-- Invisible reference elements for width sync calculation -->
	<span
		bind:this={measureSpan}
		class="font-heading font-extrabold pointer-events-none -z-50 invisible absolute select-none opacity-0 whitespace-nowrap uppercase leading-none"
		style="font-size: clamp(2.15rem, 5.4vw, 4.4rem); letter-spacing: 0px;"
		aria-hidden="true"
	>
		{PORTFOLIO_CONTENT.hero.lastName}
	</span>

	<span
		bind:this={halloMeasureSpan}
		class="font-mono text-[0.68rem] sm:text-xs pointer-events-none -z-50 invisible absolute select-none opacity-0 whitespace-nowrap font-medium uppercase leading-none"
		style="letter-spacing: 0px;"
		aria-hidden="true"
	>
		{greeting}
	</span>

	<!-- ─── Main Asymmetric Studio Composition ─── -->
	<div
		class="my-auto w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center py-4 lg:py-6"
	>
		<!-- Left Column: Sculptural Wordmark + Liquid Metallic Glint + Pill CTAs -->
		<div class="lg:col-span-6 flex flex-col items-start text-left">
			<!-- Dynamic Time-of-Day German Greeting -->
			<p
				bind:this={halloEl}
				class="font-mono text-[0.68rem] sm:text-xs will-change-transform mb-3 inline-block w-fit select-none font-medium uppercase leading-none text-[#55535F] whitespace-nowrap sm:mb-4"
				style="letter-spacing: {halloLetterSpacing}; margin-right: -{halloLetterSpacing}; transform: translateX(0px);"
			>
				{greeting}
			</p>

			<!-- Interactive Wordmark Cluster with Liquid Metallic Rose-Gold Specular Glint -->
			<div
				role="region"
				aria-label="Interactive Wordmark"
				class="relative inline-flex flex-col items-start justify-center cursor-default p-2 -m-2 group/glint"
				onmousemove={handleMouseMove}
				onmouseleave={handleMouseLeave}
			>
				<h1
					bind:this={h1El}
					class="font-heading font-extrabold inline-block w-fit select-none uppercase leading-[0.9] tracking-[-0.03em] text-[#1D1B2E] transition-[filter] duration-200"
					style="font-size: clamp(3rem, 7.2vw, 6rem); {isHovering
						? `background: radial-gradient(circle 280px at ${mouseX}% ${mouseY}%, #C97D87 0%, #8A4650 30%, #2A161B 65%, #1D1B2E 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
						: ''}"
				>
					{PORTFOLIO_CONTENT.hero.name}
				</h1>

				<h2
					bind:this={h2El}
					class="font-heading font-extrabold mt-2 sm:mt-2.5 inline-block w-fit select-none whitespace-nowrap uppercase leading-[0.9] text-[#1D1B2E] transition-[filter] duration-200"
					style="font-size: clamp(2.15rem, 5.4vw, 4.4rem); letter-spacing: {letterSpacing}; margin-right: -{letterSpacing}; {isHovering
						? `background: radial-gradient(circle 280px at ${mouseX}% ${mouseY}%, #C97D87 0%, #8A4650 30%, #2A161B 65%, #1D1B2E 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
						: ''}"
				>
					{PORTFOLIO_CONTENT.hero.lastName}
				</h2>

				<!-- Subtle brushed anodized ambient aura behind the letterforms -->
				<div
					class="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300"
					style="opacity: {isHovering
						? '0.28'
						: '0'}; background: radial-gradient(circle 240px at {mouseX}% {mouseY}%, rgba(138, 70, 80, 0.45) 0%, rgba(138, 70, 80, 0.12) 50%, transparent 75%); filter: blur(28px);"
					aria-hidden="true"
				></div>
			</div>

			<!-- Lead Statement (Sculpted Figtree 500 Aesthetic) -->
			<div class="w-full max-w-lg mt-7 pt-6 border-t border-[#1D1B2E]/12 space-y-2.5">
				<p class="font-heading text-lg sm:text-xl font-medium tracking-[-0.015em] text-[#1D1B2E]">
					{PORTFOLIO_CONTENT.hero.title}
				</p>
				<p
					class="font-body text-sm sm:text-[0.98rem] text-[#55535F] leading-relaxed"
					style="text-wrap: balance;"
				>
					{PORTFOLIO_CONTENT.hero.tagline}
				</p>
			</div>

			<!-- Foldwild-Inspired Tactile Pill Action Triggers -->
			<div class="mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
				<a
					href="#skills-projects"
					onclick={(e) => scrollToSection(e, '#skills-projects')}
					class="pill-cta w-full sm:w-auto rounded-full font-body font-medium text-[#FAF6F0] bg-[#1D1B2E] shadow-[0_18px_40px_rgba(29,27,46,0.18)] text-sm tracking-[-0.01em] px-8 py-3.5 cursor-pointer text-center inline-flex items-center justify-center gap-2.5 whitespace-nowrap focus-visible:outline-none"
				>
					<span>{PORTFOLIO_CONTENT.hero.ctaWork}</span>
					<ArrowUpRight size={16} class="pill-arrow" />
				</a>

				<a
					href="#contact"
					onclick={(e) => scrollToSection(e, '#contact')}
					onmousemove={handleContactMouseMove}
					onmouseleave={handleContactMouseLeave}
					class="pill-cta relative overflow-hidden rounded-full w-full sm:w-auto font-body font-medium text-[#1D1B2E] border border-[#1D1B2E]/25 bg-white/75 backdrop-blur-md text-sm tracking-[-0.01em] px-8 py-[13px] cursor-pointer text-center inline-flex items-center justify-center transition-all duration-200 whitespace-nowrap focus-visible:outline-none group/contact"
					style={isContactHovering
						? `border-color: #8A4650; box-shadow: 0 12px 28px rgba(138, 70, 80, 0.28), inset 0 0 14px rgba(60, 24, 30, 0.45);`
						: ''}
				>
					<div
						class="pointer-events-none absolute inset-0 transition-opacity duration-200 -z-10"
						style="opacity: {isContactHovering
							? '1'
							: '0'}; background: radial-gradient(circle 90px at {contactMouseX}% {contactMouseY}%, rgba(138, 70, 80, 0.45) 0%, rgba(94, 42, 50, 0.3) 35%, rgba(30, 15, 18, 0.2) 65%, rgba(0, 0, 0, 0.08) 100%);"
						aria-hidden="true"
					></div>

					<span
						class="relative z-10 transition-colors duration-200"
						style={isContactHovering
							? `background: radial-gradient(circle 90px at ${contactMouseX}% ${contactMouseY}%, #C97D87 0%, #8A4650 35%, #4A1F26 70%, #1D1B2E 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
							: ''}
					>
						{PORTFOLIO_CONTENT.hero.ctaContact}
					</span>
				</a>
			</div>
		</div>

		<!-- Right Column: Foldwild-Inspired Floating Pastel Showcase Card + Index Rail -->
		<div
			class="lg:col-span-6 relative mt-2 lg:mt-0"
			role="region"
			aria-label="Featured works preview stage"
			onmouseenter={() => (stagePaused = true)}
			onmousemove={handleStageMouseMove}
			onmouseleave={handleStageMouseLeave}
		>
			<div
				class="relative rounded-3xl p-5 sm:p-7 transition-colors duration-700 border border-[#1D1B2E]/10 shadow-[0_24px_64px_rgba(29,27,46,0.08)] backdrop-blur-md"
				style="background-color: {activeProject.pastel.washRgba};"
			>
				<!-- Stage Card Header: Active Edition & Category -->
				<div class="flex items-center justify-between gap-4 mb-5">
					<div class="flex items-center gap-2.5 text-xs font-mono text-[#1D1B2E]/75">
						<span class="font-semibold tabular-nums">0{activeProject.vol}</span>
						<span aria-hidden="true">·</span>
						<span>{activeProject.category.english} Edition</span>
					</div>
					<span class="font-mincho text-sm font-semibold text-[#1D1B2E]/80">
						{activeProject.element.kanji}
						{activeProject.element.english}
					</span>
				</div>

				<!-- Floating Inner Pastel Panel + Parallax Preview -->
				<div
					class="relative rounded-2xl p-5 sm:p-6 transition-colors duration-700 overflow-hidden border border-white/60"
					style="background-color: {activeProject.pastel.panel};"
				>
					<!-- Soft Parallax Media Composition -->
					<div
						class="relative transition-transform duration-300 ease-out"
						style="transform: translate3d({parallaxX}px, {parallaxY}px, 0);"
					>
						<button
							type="button"
							onclick={() => openProjectFromIndex(activeProject.id)}
							class="w-full block text-left group cursor-pointer focus-visible:outline-none"
							aria-label="Inspect {activeProject.name} case study"
						>
							<div
								class="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#1D1B2E] shadow-[0_18px_36px_rgba(29,27,46,0.16)]"
							>
								<img
									src={activeProject.image}
									alt="{activeProject.name} showcase preview"
									referrerPolicy="no-referrer"
									class="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
								/>
								<div
									class="absolute inset-0 bg-gradient-to-t from-[#1D1B2E]/75 via-[#1D1B2E]/15 to-transparent flex items-end justify-between p-4"
								>
									<div class="min-w-0 pr-3">
										<p
											class="font-heading font-semibold text-lg sm:text-xl text-[#FAF6F0] truncate"
										>
											{activeProject.name}
										</p>
										<p class="font-body text-xs text-[#FAF6F0]/80 truncate">
											{activeProject.tech.slice(0, 3).join(' · ')}
										</p>
									</div>
									<span
										class="w-10 h-10 rounded-full bg-[#FAF6F0] text-[#1D1B2E] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
									>
										<ArrowUpRight size={16} />
									</span>
								</div>
							</div>
						</button>
					</div>

					<!-- Soft Elliptical Ground Shadow (Foldwild §1.1 signature) -->
					<div class="sculpture-shadow mx-auto w-2/3 h-4 mt-4 opacity-50" aria-hidden="true"></div>
				</div>

				<!-- Foldwild-Style Numbered Index Strip with Animated Progress Line -->
				<div class="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
					{#each projects as project, idx}
						{@const isSelected = activeStageIndex === idx}
						<button
							type="button"
							onclick={() => selectStageSlide(idx)}
							class="relative pt-2.5 pb-1.5 px-2 text-left cursor-pointer transition-opacity duration-200 rounded-lg hover:bg-white/40 {isSelected
								? 'opacity-100'
								: 'opacity-60 hover:opacity-90'}"
						>
							<!-- Top Animated 2px Progress Track -->
							<div
								class="absolute top-0 left-2 right-2 h-[2px] bg-[#1D1B2E]/15 overflow-hidden"
								aria-hidden="true"
							>
								{#if isSelected}
									<div
										class="h-full bg-[#1D1B2E] transition-[width] duration-100 ease-linear"
										style="width: {stageProgress}%;"
									></div>
								{/if}
							</div>

							<span class="font-mono text-[0.65rem] text-[#1D1B2E]/65 block tabular-nums">
								0{project.vol}
							</span>
							<span class="font-heading text-xs font-semibold text-[#1D1B2E] block truncate">
								{project.shortName}
							</span>
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>

	<!-- Subtle Footer Metadata Bar -->
	<div
		class="w-full max-w-6xl mx-auto flex items-center justify-between pt-3 border-t border-[#1D1B2E]/10 text-xs text-[#64626E]"
	>
		<div class="flex items-center gap-2.5 font-mono text-[0.68rem] tracking-wider">
			<span>{PORTFOLIO_CONTENT.hero.location}</span>
			<span aria-hidden="true">·</span>
			<span class="hidden sm:inline">Interactive Honeycomb Canvas</span>
		</div>
		<a
			href="#why-me"
			onclick={(e) => scrollToSection(e, '#why-me')}
			class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#1D1B2E]/75 hover:text-[#1D1B2E] transition-colors cursor-pointer"
		>
			{PORTFOLIO_CONTENT.hero.scrollHint} ↓
		</a>
	</div>
</section>
