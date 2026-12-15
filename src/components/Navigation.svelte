<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { PORTFOLIO_CONTENT, type NavItem } from '$lib/constants';
	import { ArrowUpRight } from './icons';
	import StickManLogo from './StickManLogo.svelte';

	let { activeSection = '#home' }: { activeSection?: string } = $props();
	let menuOpen = $state(false);
	let scrolled = $state(false);
	let hoveredProjectIndex = $state(0);

	const navItems: NavItem[] = PORTFOLIO_CONTENT.navLinks;
	const projects = PORTFOLIO_CONTENT.projects;

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	function handleNavClick(e: MouseEvent, target: string) {
		menuOpen = false;
		if (typeof document !== 'undefined') {
			const targetEl = document.querySelector(target);
			if (targetEl) {
				e.preventDefault();
				targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
				try {
					history.pushState(null, '', target);
				} catch {
					// Fallback for restricted frame contexts
				}
			}
		}
	}

	function handleProjectJump(projectId: number) {
		menuOpen = false;
		if (typeof document !== 'undefined') {
			const projectsEl = document.querySelector('#skills-projects');
			if (projectsEl) {
				projectsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		}
		if (typeof window !== 'undefined') {
			window.dispatchEvent(new CustomEvent('open-project-case-study', { detail: { projectId } }));
		}
	}

	function handleScroll() {
		if (typeof window !== 'undefined') {
			scrolled = window.scrollY > 40;
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape' && menuOpen) {
			closeMenu();
		}
	}

	onMount(() => {
		if (typeof window !== 'undefined') {
			handleScroll();
			window.addEventListener('scroll', handleScroll, { passive: true });
			window.addEventListener('keydown', handleKeyDown);
		}
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('keydown', handleKeyDown);
		}
	});
</script>

<!-- ─── Persistent 3-Zone Top Bar Chrome (Foldwild Minimalist Header) ─── -->
<header
	id="site-header"
	class="fixed top-0 left-0 right-0 z-40 px-5 sm:px-8 lg:px-12 py-3 sm:py-4 flex items-center justify-between gap-8 transition-all duration-300 pointer-events-none {scrolled &&
	!menuOpen
		? 'bg-[#FBFAF8]/85 backdrop-blur-md border-b border-[#1D1B2E]/8'
		: 'bg-transparent border-b border-transparent'}"
>
	<!-- Zone 1: Brand Lockup (Stacked lowercase studio wordmark + kinetic StickMan) -->
	<a
		href="#home"
		onclick={(e) => handleNavClick(e, '#home')}
		class="pointer-events-auto inline-flex items-center gap-2.5 cursor-pointer group shrink-0 whitespace-nowrap focus-visible:outline-none"
		aria-label="Scroll to home — Demitri Echols"
	>
		<StickManLogo
			section={activeSection}
			size={30}
			color="#1D1B2E"
			showBadge={false}
			class="transition-transform duration-300 group-hover:scale-105"
		/>
		<span
			class="font-heading font-medium text-[0.95rem] leading-[0.9] tracking-[-0.02em] text-[#1D1B2E] flex flex-col text-left lowercase"
		>
			<span>demitri</span>
			<span class="opacity-70">echols</span>
		</span>
	</a>

	<!-- Zone 2: Clean Single-Line Nav Links (Desktop) -->
	<nav
		class="hidden lg:flex items-center gap-8 pointer-events-auto"
		aria-label="Desktop Primary Navigation"
	>
		{#each navItems as item}
			{@const isActive = activeSection === item.target}
			<a
				href={item.target}
				data-target={item.target}
				onclick={(e) => handleNavClick(e, item.target)}
				class="relative font-body text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-200 {isActive
					? 'text-[#1D1B2E]'
					: 'text-[#55535F] hover:text-[#1D1B2E]'}"
				aria-current={isActive ? 'page' : undefined}
			>
				<span>{item.label}</span>
				<span
					class="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#1D1B2E] transition-transform duration-300 origin-left {isActive
						? 'scale-x-100'
						: 'scale-x-0'}"
					aria-hidden="true"
				></span>
			</a>
		{/each}
	</nav>

	<!-- Zone 3: Circular Animated Hamburger / Close Trigger -->
	<div class="pointer-events-auto flex items-center shrink-0">
		<button
			type="button"
			onclick={toggleMenu}
			class="relative w-12 h-12 rounded-full flex items-center justify-center cursor-pointer overflow-hidden transition-transform duration-300 hover:scale-105 focus-visible:outline-none"
			aria-label={menuOpen ? 'Close studio menu' : 'Open studio menu'}
			aria-expanded={menuOpen}
			aria-controls="studio-menu-overlay"
		>
			<!-- Expanding Deep-Ink Circle Backdrop -->
			<span
				class="absolute inset-0 rounded-full bg-[#1D1B2E] transition-transform duration-500 ease-[cubic-bezier(.77,0,.18,1)] {menuOpen
					? 'scale-100'
					: 'scale-0'}"
				aria-hidden="true"
			></span>

			<!-- Three Morphing Bars -->
			<span class="relative z-10 w-[22px] h-[16px] flex flex-col justify-between items-center">
				<span
					class="block h-[2px] w-full transition-all duration-500 ease-[cubic-bezier(.77,0,.18,1)] origin-center {menuOpen
						? 'bg-[#FAF6F0] translate-y-[7px] rotate-45 scale-x-[0.75]'
						: 'bg-[#1D1B2E]'}"
				></span>
				<span
					class="block h-[2px] w-full transition-all duration-300 ease-[cubic-bezier(.77,0,.18,1)] {menuOpen
						? 'bg-[#FAF6F0] opacity-0 scale-x-0'
						: 'bg-[#1D1B2E] opacity-100'}"
				></span>
				<span
					class="block h-[2px] w-full transition-all duration-500 ease-[cubic-bezier(.77,0,.18,1)] origin-center {menuOpen
						? 'bg-[#FAF6F0] -translate-y-[7px] -rotate-45 scale-x-[0.75]'
						: 'bg-[#1D1B2E]'}"
				></span>
			</span>
		</button>
	</div>
</header>

<!-- ─── Fullscreen Ivory Clip-Path Menu Overlay (Foldwild §9) ─── -->
<div
	id="studio-menu-overlay"
	role="dialog"
	aria-modal="true"
	aria-label="Portfolio Navigation Menu"
	aria-hidden={!menuOpen}
	class="fixed inset-0 z-30 bg-[#FAF6F0]/96 backdrop-blur-xl text-[#1D1B2E] flex flex-col justify-between px-6 sm:px-10 lg:px-16 pt-24 pb-10 transition-[clip-path,opacity] duration-700 ease-[cubic-bezier(.16,1,.3,1)] {menuOpen
		? 'pointer-events-auto opacity-100'
		: 'pointer-events-none opacity-0'}"
	style="clip-path: {menuOpen
		? 'circle(155% at calc(100% - 44px) 38px)'
		: 'circle(0% at calc(100% - 44px) 38px)'};"
>
	<div
		class="my-auto max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
	>
		<!-- Column 1: Live Layered Pastel Preview Card (Desktop) -->
		<div class="hidden lg:block lg:col-span-4">
			<div
				class="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border border-[#1D1B2E]/10 shadow-[0_24px_60px_rgba(29,27,46,0.12)] transition-transform duration-700 {menuOpen
					? 'translate-y-0 opacity-100'
					: 'translate-y-8 opacity-0'}"
			>
				{#each projects as project, idx}
					{@const isCurrent = hoveredProjectIndex === idx}
					<div
						class="absolute inset-0 p-6 flex flex-col justify-between transition-opacity duration-500 ease-out"
						style="background-color: {project.pastel.panel}; opacity: {isCurrent
							? 1
							: 0}; pointer-events: {isCurrent ? 'auto' : 'none'};"
					>
						<div class="flex items-center justify-between text-xs font-mono text-[#1D1B2E]/70">
							<span>Vol. 0{project.vol}</span>
							<span>{project.element.kanji} · {project.category.english}</span>
						</div>

						<div class="relative my-auto py-4">
							<div
								class="relative overflow-hidden rounded-xl border border-[#1D1B2E]/10 shadow-[0_14px_30px_rgba(29,27,46,0.14)] bg-[#1D1B2E]"
							>
								<img
									src={project.image}
									alt="{project.name} preview"
									referrerPolicy="no-referrer"
									class="w-full aspect-[16/10] object-cover"
								/>
							</div>
							<div class="sculpture-shadow mx-auto w-3/5 h-4 mt-3 opacity-45"></div>
						</div>

						<div>
							<p class="font-heading font-semibold text-xl text-[#1D1B2E] leading-tight">
								{project.name}
							</p>
							<p class="font-body text-xs text-[#55535F] mt-1 line-clamp-2">
								{project.tagline}
							</p>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Column 2: Numbered Section Index Links -->
		<nav class="lg:col-span-4" aria-label="Overlay primary sections">
			<p class="font-mono text-xs uppercase tracking-[0.14em] text-[#64626E] mb-4">Directory</p>
			<ul class="flex flex-col gap-3 sm:gap-4" role="list">
				{#each navItems as item, idx}
					{@const isActive = activeSection === item.target}
					<li
						style="transition-delay: {menuOpen ? idx * 45 : 0}ms;"
						class="transition-all duration-500 {menuOpen
							? 'translate-y-0 opacity-100'
							: 'translate-y-6 opacity-0'}"
					>
						<a
							href={item.target}
							onclick={(e) => handleNavClick(e, item.target)}
							tabindex={menuOpen ? 0 : -1}
							class="group inline-flex items-baseline gap-3 py-1 transition-transform duration-300 hover:translate-x-2.5"
						>
							<span class="font-mono text-xs text-[#64626E] tabular-nums">{item.number}.</span>
							<span
								class="font-heading text-3xl sm:text-4xl font-medium tracking-[-0.02em] transition-colors {isActive
									? 'text-[#1D1B2E]'
									: 'text-[#1D1B2E]/75 group-hover:text-[#1D1B2E]'}"
							>
								{item.label}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>

		<!-- Column 3: Pastel Project Swatches Directory -->
		<div class="lg:col-span-4">
			<p class="font-mono text-xs uppercase tracking-[0.14em] text-[#64626E] mb-4">
				Selected Editions
			</p>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
				{#each projects as project, idx}
					{@const isHighlighted = hoveredProjectIndex === idx}
					<button
						type="button"
						onmouseenter={() => (hoveredProjectIndex = idx)}
						onfocus={() => (hoveredProjectIndex = idx)}
						onclick={() => handleProjectJump(project.id)}
						tabindex={menuOpen ? 0 : -1}
						class="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left cursor-pointer transition-all duration-200 {isHighlighted
							? 'bg-white/90 shadow-sm opacity-100'
							: 'opacity-75 hover:opacity-100 hover:bg-white/60'}"
					>
						<div class="flex items-center gap-3 min-w-0">
							<div
								class="w-12 h-12 rounded-lg shrink-0 flex items-center justify-center overflow-hidden border border-[#1D1B2E]/10"
								style="background-color: {project.pastel.panel};"
							>
								<img
									src={project.image}
									alt=""
									referrerPolicy="no-referrer"
									class="w-9 h-9 object-cover rounded shadow-sm"
								/>
							</div>
							<div class="min-w-0">
								<span class="font-heading text-sm font-semibold text-[#1D1B2E] block truncate">
									{project.name}
								</span>
								<span class="font-mono text-[0.68rem] text-[#64626E] block truncate">
									{project.category.english} · {project.element.english}
								</span>
							</div>
						</div>
						<ArrowUpRight size={15} class="text-[#1D1B2E]/50 shrink-0" />
					</button>
				{/each}
			</div>
		</div>
	</div>

	<!-- Overlay Footer Strip -->
	<div
		class="max-w-6xl w-full mx-auto pt-6 border-t border-[#1D1B2E]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64626E]"
	>
		<span class="font-body">{PORTFOLIO_CONTENT.hero.location}</span>
		<span class="font-mono">&copy; 2026 Demitri Echols</span>
	</div>
</div>
