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
		}
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('resize', syncWidth);
		}
		if (greetingInterval) {
			clearInterval(greetingInterval);
		}
		if (resizeObserver) {
			resizeObserver.disconnect();
		}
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
	class="snap-section relative flex min-h-screen min-h-dvh w-full select-none flex-col justify-between px-5 pt-20 pb-8 sm:px-10 lg:px-16 lg:py-12 z-10"
	aria-label="Hero Introduction"
>
	<!-- Invisible reference elements for width sync calculation -->
	<span
		bind:this={measureSpan}
		class="font-heading pointer-events-none -z-50 invisible absolute select-none opacity-0 whitespace-nowrap uppercase leading-none"
		style="font-size: clamp(2.15rem, 5.8vw, 4.75rem); letter-spacing: 0px;"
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

	<!-- Top Editorial Swiss Masthead Rule -->
	<div
		class="w-full max-w-6xl mx-auto flex items-center justify-between border-b border-[#E5E5E5] pb-3.5 text-xs text-[#666666]"
	>
		<span class="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-[#444444]">
			01 · Editorial Monograph
		</span>
		<div
			class="hidden sm:flex items-center gap-2.5 font-mono text-[0.68rem] tracking-wider uppercase text-[#666666]"
		>
			<span>{PORTFOLIO_CONTENT.hero.location}</span>
			<span aria-hidden="true" class="text-[#CCCCCC]">·</span>
			<span>Full-Stack &amp; Applied AI</span>
		</div>
	</div>

	<!-- ─── Asymmetric 12-Column Swiss Editorial Composition ─── -->
	<div
		class="my-auto w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center py-8 lg:py-10"
	>
		<!-- Left Column: Monumental Typographic Monolith + Primary Actions -->
		<div class="lg:col-span-7 flex flex-col items-start text-left">
			<!-- Dynamic Time-of-Day German Greeting -->
			<p
				bind:this={halloEl}
				class="font-mono text-[0.68rem] sm:text-xs will-change-transform mb-3 inline-block w-fit select-none font-medium uppercase leading-none text-[#555555] whitespace-nowrap sm:mb-3.5"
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
				<!-- Primary Brand Wordmark: DEMITRI -->
				<h1
					bind:this={h1El}
					class="font-heading inline-block w-fit select-none uppercase leading-[0.9] tracking-[-0.025em] text-[#000000] transition-[filter] duration-200"
					style="font-size: clamp(3rem, 7.6vw, 6.5rem); {isHovering
						? `background: radial-gradient(circle 280px at ${mouseX}% ${mouseY}%, #C97D87 0%, #8A4650 30%, #2A161B 65%, #000000 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
						: ''}"
				>
					{PORTFOLIO_CONTENT.hero.name}
				</h1>

				<!-- Family Name: ECHOLS (Width-locked to DEMITRI) -->
				<h2
					bind:this={h2El}
					class="font-heading mt-2 sm:mt-2.5 inline-block w-fit select-none whitespace-nowrap uppercase leading-[0.9] text-[#000000] transition-[filter] duration-200"
					style="font-size: clamp(2.15rem, 5.8vw, 4.75rem); letter-spacing: {letterSpacing}; margin-right: -{letterSpacing}; {isHovering
						? `background: radial-gradient(circle 280px at ${mouseX}% ${mouseY}%, #C97D87 0%, #8A4650 30%, #2A161B 65%, #000000 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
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

			<!-- Crisp Swiss Divider + Lead Statement -->
			<div class="w-full max-w-xl mt-7 pt-6 border-t border-[#E5E5E5] space-y-2.5">
				<p class="font-body text-base sm:text-lg font-semibold tracking-[-0.01em] text-[#111111]">
					{PORTFOLIO_CONTENT.hero.title}
				</p>
				<p
					class="font-body text-sm sm:text-[0.95rem] text-[#555555] leading-relaxed"
					style="text-wrap: balance;"
				>
					{PORTFOLIO_CONTENT.hero.tagline}
				</p>
			</div>

			<!-- Action Triggers -->
			<div class="mt-7 sm:mt-8 flex flex-wrap items-center gap-4 w-full sm:w-auto">
				<a
					href="#skills-projects"
					onclick={(e) => scrollToSection(e, '#skills-projects')}
					class="w-full sm:w-auto font-body font-semibold text-white bg-[#000000] hover:bg-[#4682B4] text-[0.75rem] tracking-[0.12em] uppercase px-8 py-3.5 cursor-pointer text-center inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-[#4682B4] focus-visible:outline-none"
				>
					<span>{PORTFOLIO_CONTENT.hero.ctaWork}</span>
					<ArrowUpRight size={14} />
				</a>

				<a
					href="#contact"
					onclick={(e) => scrollToSection(e, '#contact')}
					onmousemove={handleContactMouseMove}
					onmouseleave={handleContactMouseLeave}
					class="relative overflow-hidden w-full sm:w-auto font-body font-semibold text-[#000000] border border-[#000000] bg-white/60 backdrop-blur-sm text-[0.75rem] tracking-[0.12em] uppercase px-8 py-[13px] cursor-pointer text-center inline-flex items-center justify-center transition-all duration-200 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-[#4682B4] focus-visible:outline-none group/contact"
					style={isContactHovering
						? `border-color: #8A4650; box-shadow: 0 0 20px rgba(138, 70, 80, 0.45), inset 0 0 14px rgba(60, 24, 30, 0.55);`
						: ''}
				>
					<div
						class="pointer-events-none absolute inset-0 transition-opacity duration-200 -z-10"
						style="opacity: {isContactHovering
							? '1'
							: '0'}; background: radial-gradient(circle 90px at {contactMouseX}% {contactMouseY}%, rgba(138, 70, 80, 0.5) 0%, rgba(94, 42, 50, 0.35) 35%, rgba(30, 15, 18, 0.25) 65%, rgba(0, 0, 0, 0.1) 100%);"
						aria-hidden="true"
					></div>

					<span
						class="relative z-10 transition-colors duration-200"
						style={isContactHovering
							? `background: radial-gradient(circle 90px at ${contactMouseX}% ${contactMouseY}%, #C97D87 0%, #8A4650 35%, #4A1F26 70%, #111111 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
							: ''}
					>
						{PORTFOLIO_CONTENT.hero.ctaContact}
					</span>
				</a>
			</div>
		</div>

		<!-- Right Column: Frosted White-on-White Stencil Folio Index -->
		<div class="lg:col-span-5 relative mt-2 lg:mt-0">
			<!-- Tactile Stepped Stencil Layer Behind Card -->
			<div
				class="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 stencil-plate -z-10 hidden sm:block"
				aria-hidden="true"
			></div>

			<div class="stencil-glass p-5 sm:p-6 relative">
				<!-- Folio Header -->
				<div class="flex items-baseline justify-between border-b border-[#E5E5E5] pb-3.5 mb-1">
					<div>
						<span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#666666] block">
							Selected Works Index
						</span>
						<h3 class="font-heading text-sm sm:text-base text-[#111111] tracking-wide mt-0.5">
							Production Editions
						</h3>
					</div>
					<span class="font-mono text-xs tabular-nums text-[#8A4650] font-semibold"> 01 — 04 </span>
				</div>

				<!-- Interactive Project Volume Index Rows -->
				<div class="divide-y divide-[#EAEAEA]">
					{#each PORTFOLIO_CONTENT.projects as project}
						<button
							type="button"
							onclick={() => openProjectFromIndex(project.id)}
							class="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer transition-colors hover:bg-white/60 px-1 -mx-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4682B4]"
						>
							<div class="flex items-center gap-3 min-w-0">
								<span
									class="font-mincho text-base font-bold w-6 text-center shrink-0"
									style="color: {project.element.color};"
									title={project.element.english}
								>
									{project.element.kanji}
								</span>
								<div class="min-w-0">
									<div
										class="font-body text-sm font-semibold text-[#111111] group-hover:text-[#4682B4] transition-colors truncate"
									>
										{project.name}
									</div>
									<div class="font-mono text-[0.65rem] text-[#666666] truncate">
										{project.category.english} · {project.tech.slice(0, 2).join(', ')}
									</div>
								</div>
							</div>

							<div class="flex items-center gap-2 shrink-0">
								<span class="font-mono text-[0.65rem] tabular-nums text-[#888888]">
									Vol. 0{project.vol}
								</span>
								<ArrowUpRight
									size={14}
									class="text-[#888888] group-hover:text-[#4682B4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
								/>
							</div>
						</button>
					{/each}
				</div>

				<!-- Tactile Surface Note -->
				<div
					class="mt-3 pt-3 border-t border-[#E5E5E5] flex items-center justify-between gap-3 text-[0.68rem] font-mono text-[#666666]"
				>
					<span>Tactile Grid Active</span>
					<span class="text-[#888888]">Sweep or tap canvas</span>
				</div>
			</div>
		</div>
	</div>

	<!-- Scroll Indicator at Bottom -->
	<div
		class="w-full max-w-6xl mx-auto flex items-center justify-between pt-2 pointer-events-none"
		aria-hidden="true"
	>
		<span class="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-[#777777]">
			{PORTFOLIO_CONTENT.hero.scrollHint}
		</span>
		<div class="w-12 h-[1px] bg-[#E5E5E5] relative overflow-hidden">
			<div class="w-5 h-full bg-[#8A4650]"></div>
		</div>
	</div>
</section>
