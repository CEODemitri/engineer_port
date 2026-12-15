<script lang="ts">
	import { PORTFOLIO_CONTENT } from '$lib/constants';
	import { ArrowUpRight } from './icons';
	import StickManLogo from './StickManLogo.svelte';

	const navLinks = PORTFOLIO_CONTENT.navLinks;

	function handleScrollTo(e: MouseEvent, target: string) {
		if (typeof document !== 'undefined') {
			const el = document.querySelector(target);
			if (el) {
				e.preventDefault();
				el.scrollIntoView({ behavior: 'smooth', block: 'start' });
				try {
					history.pushState(null, '', target);
				} catch {
					// Fallback for restricted frame contexts
				}
			}
		}
	}

	function handleReplayIntro() {
		if (typeof window !== 'undefined') {
			window.scrollTo({ top: 0, behavior: 'smooth' });
			window.dispatchEvent(new CustomEvent('replay-preloader'));
		}
	}
</script>

<footer
	id="footer"
	class="relative w-full bg-[#1D1B2E] text-[#FAF6F0] py-16 sm:py-20 px-6 lg:px-16 overflow-hidden select-none z-20"
	aria-label="Portfolio Footer"
>
	<div class="max-w-6xl w-full mx-auto flex flex-col justify-between">
		<!-- Top Row: Studio Sign-off & Brand -->
		<div
			class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-14 border-b border-[#FAF6F0]/12"
		>
			<div class="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
				<div
					class="p-4 rounded-2xl border border-[#FAF6F0]/15 bg-[#FAF6F0]/5 flex items-center justify-center"
				>
					<StickManLogo section="footer" size={64} color="#FAF6F0" class="text-[#FAF6F0]" />
				</div>

				<div class="flex flex-col">
					<h2 class="font-heading font-semibold text-[#FAF6F0] text-2xl sm:text-3xl tracking-tight">
						Any questions? Let's build together.
					</h2>
					<p class="font-body text-sm text-[#FAF6F0]/75 mt-2 max-w-md leading-relaxed">
						{PORTFOLIO_CONTENT.tagline}. Available for full-stack architecture, operations tooling,
						and applied AI systems.
					</p>
				</div>
			</div>

			<div class="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
				<a
					href="mailto:{PORTFOLIO_CONTENT.contact.email}"
					class="pill-cta rounded-full bg-[#FAF6F0] text-[#1D1B2E] px-7 py-3.5 font-body text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
				>
					<span>Email Demitri</span>
					<ArrowUpRight size={15} class="pill-arrow" />
				</a>
				<button
					type="button"
					onclick={handleReplayIntro}
					class="rounded-full border border-[#FAF6F0]/25 hover:border-[#FAF6F0]/60 text-[#FAF6F0]/85 hover:text-[#FAF6F0] px-6 py-3.5 font-body text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
				>
					Replay Intro
				</button>
			</div>
		</div>

		<!-- Middle Navigation Links -->
		<div class="py-8 border-b border-[#FAF6F0]/12 flex flex-wrap gap-6 sm:gap-10 items-center">
			{#each navLinks as item}
				<a
					href={item.target}
					onclick={(e) => handleScrollTo(e, item.target)}
					class="font-body font-medium text-xs tracking-wide text-[#FAF6F0]/75 hover:text-[#FAF6F0] cursor-pointer transition-colors"
				>
					{item.number}. {item.label}
				</a>
			{/each}
		</div>

		<!-- Bottom Row -->
		<div class="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
			<p class="font-body text-xs text-[#FAF6F0]/60">
				&copy; 2026 Demitri Echols. All rights reserved.
			</p>
			<p class="font-mono text-xs text-[#FAF6F0]/45">
				Engineered with SvelteKit &amp; Interactive Canvas
			</p>
		</div>
	</div>
</footer>
