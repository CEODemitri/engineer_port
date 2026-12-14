<script lang="ts">
	import { onMount, onDestroy, tick } from 'svelte';
	import { PORTFOLIO_CONTENT } from '$lib/constants';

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
</script>

<section
	id="home"
	data-section="01"
	class="snap-section relative flex min-h-screen min-h-dvh w-full select-none flex-col items-center justify-between px-6 py-16 sm:px-10 lg:px-16 lg:py-24 z-10"
	aria-label="Hero Introduction"
>
	<!-- Invisible reference elements for width sync calculation -->
	<span
		bind:this={measureSpan}
		class="font-heading pointer-events-none -z-50 invisible absolute select-none opacity-0 whitespace-nowrap uppercase leading-none"
		style="font-size: clamp(2.25rem, 6.5vw, 5.5rem); letter-spacing: 0px;"
		aria-hidden="true"
	>
		{PORTFOLIO_CONTENT.hero.lastName}
	</span>

	<span
		bind:this={halloMeasureSpan}
		class="font-mono text-[0.7rem] sm:text-xs pointer-events-none -z-50 invisible absolute select-none opacity-0 whitespace-nowrap font-medium uppercase leading-none"
		style="letter-spacing: 0px;"
		aria-hidden="true"
	>
		{greeting}
	</span>

	<!-- Top Header Metadata -->
	<div class="w-full max-w-5xl flex items-center justify-end pt-2">
		<div
			class="hidden sm:flex items-center gap-2 font-mono text-[0.65rem] tracking-wider uppercase text-[#999999]"
		>
			<span>FULL-STACK</span>
			<span class="text-[#E5E5E5]">•</span>
			<span>OPERATIONS</span>
			<span class="text-[#E5E5E5]">•</span>
			<span>AI SYSTEMS</span>
		</div>
	</div>

	<!-- ─── Center Hero Content (Modern, Open, Editorial Spacing) ─── -->
	<div
		class="my-auto flex w-full max-w-5xl flex-col items-center justify-center text-center py-8 sm:py-12"
	>
		<!-- Dynamic Time-of-Day German Greeting -->
		<p
			bind:this={halloEl}
			class="font-mono text-[0.7rem] sm:text-xs will-change-transform mb-3 inline-block w-fit select-none font-medium uppercase leading-none text-[#666666] whitespace-nowrap sm:mb-3.5"
			style="letter-spacing: {halloLetterSpacing}; margin-right: -{halloLetterSpacing}; transform: translateX(0px);"
		>
			{greeting}
		</p>

		<!-- Interactive Wordmark Cluster with Liquid Metallic Rose-Gold Specular Glint -->
		<div
			role="region"
			aria-label="Interactive Wordmark"
			class="relative inline-flex flex-col items-center justify-center cursor-default p-2 -m-2 group/glint"
			onmousemove={handleMouseMove}
			onmouseleave={handleMouseLeave}
		>
			<!-- Primary Brand Wordmark: DEMITRI with brushed metallic specular reflection -->
			<h1
				bind:this={h1El}
				class="font-heading inline-block w-fit select-none uppercase leading-[0.92] tracking-[-0.025em] text-[#000000] transition-[filter] duration-200"
				style="font-size: clamp(3.25rem, 8.5vw, 7.5rem); {isHovering
					? `background: radial-gradient(circle 280px at ${mouseX}% ${mouseY}%, #C97D87 0%, #8A4650 30%, #2A161B 65%, #000000 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
					: ''}"
			>
				{PORTFOLIO_CONTENT.hero.name}
			</h1>

			<!-- Family Name: ECHOLS (Width-locked to DEMITRI with continuous metallic shimmer) -->
			<h2
				bind:this={h2El}
				class="font-heading mt-2 sm:mt-3 inline-block w-fit select-none whitespace-nowrap uppercase leading-[0.92] text-[#000000] transition-[filter] duration-200"
				style="font-size: clamp(2.25rem, 6.5vw, 5.5rem); letter-spacing: {letterSpacing}; margin-right: -{letterSpacing}; {isHovering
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

		<!-- Divider line for architectural structure -->
		<div class="w-16 h-[1px] bg-[#E5E5E5] my-6 sm:my-8"></div>

		<!-- Professional Sub-Title & Value Tagline -->
		<div class="max-w-2xl space-y-3">
			<p
				class="font-body text-base sm:text-lg lg:text-xl font-medium tracking-[0.04em] text-[#222222]"
			>
				{PORTFOLIO_CONTENT.hero.title}
			</p>
			<p class="font-body text-sm sm:text-base text-[#666666] leading-relaxed max-w-xl mx-auto">
				{PORTFOLIO_CONTENT.hero.tagline}
			</p>
		</div>

		<!-- Action Triggers (Modern, clean, spaced) -->
		<div
			class="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full max-w-md"
		>
			<a
				href="#skills-projects"
				onclick={(e) => scrollToSection(e, '#skills-projects')}
				class="w-full sm:w-auto font-body font-semibold text-white bg-[#000000] hover:bg-[#4682B4] text-[0.75rem] tracking-[0.12em] uppercase px-8 py-3.5 cursor-pointer text-center inline-block transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#4682B4] focus-visible:outline-none"
			>
				{PORTFOLIO_CONTENT.hero.ctaWork}
			</a>

			<a
				href="#contact"
				onclick={(e) => scrollToSection(e, '#contact')}
				onmousemove={handleContactMouseMove}
				onmouseleave={handleContactMouseLeave}
				class="relative overflow-hidden w-full sm:w-auto font-body font-semibold text-[#000000] border border-[#000000] text-[0.75rem] tracking-[0.12em] uppercase px-8 py-[13px] cursor-pointer text-center inline-flex items-center justify-center transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#4682B4] focus-visible:outline-none group/contact"
				style={isContactHovering
					? `border-color: #8A4650; box-shadow: 0 0 20px rgba(138, 70, 80, 0.45), inset 0 0 14px rgba(60, 24, 30, 0.55);`
					: ''}
			>
				<!-- Darker, deep gunmetal & burnished metallic rose-gold liquid surface glint -->
				<div
					class="pointer-events-none absolute inset-0 transition-opacity duration-300 -z-10"
					style="opacity: {isContactHovering
						? '1'
						: '0'}; background: radial-gradient(circle 90px at {contactMouseX}% {contactMouseY}%, rgba(138, 70, 80, 0.5) 0%, rgba(94, 42, 50, 0.35) 35%, rgba(30, 15, 18, 0.25) 65%, rgba(0, 0, 0, 0.1) 100%);"
					aria-hidden="true"
				></div>

				<!-- Specular metallic text sheen with deeper industrial bronze/rose core -->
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

	<!-- Scroll Indicator at Bottom -->
	<div class="flex flex-col items-center gap-2 pointer-events-none pb-2" aria-hidden="true">
		<span class="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-[#888888]">
			{PORTFOLIO_CONTENT.hero.scrollHint}
		</span>
		<div class="w-[1px] h-7 bg-[#E5E5E5] relative overflow-hidden">
			<div class="w-full h-2.5 bg-[#B76E79] animate-bounce" style="animation-duration: 2s;"></div>
		</div>
	</div>
</section>
