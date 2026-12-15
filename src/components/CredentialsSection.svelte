<script lang="ts">
	import { PORTFOLIO_CONTENT } from '$lib/constants';

	const credentials = PORTFOLIO_CONTENT.credentials;
</script>

<section
	id="credentials"
	data-section="04"
	class="snap-section relative min-h-screen min-h-dvh w-full flex items-center justify-center px-5 sm:px-10 lg:px-16 py-20 sm:py-24 z-10 bg-transparent border-t border-[#1D1B2E]/8"
	aria-label="Credentials and Trajectory"
>
	<!-- Soft Lavender Ambient Accent (Letting 3D Honeycomb show cleanly) -->
	<div
		class="pointer-events-none absolute -top-20 right-0 w-[460px] h-[460px] rounded-full bg-[#CDBBF2] -z-10 blur-[100px] opacity-30"
		aria-hidden="true"
	></div>

	<div class="max-w-6xl w-full mx-auto">
		<!-- Section Header -->
		<div class="flex flex-wrap items-baseline justify-between gap-4 pb-6 mb-4">
			<span class="font-mono text-xs uppercase tracking-[0.14em] text-[#55535F]">
				04 · Engineering Trajectory
			</span>
			<span class="font-mono text-xs text-[#64626E] tabular-nums">
				2020 — Present · 05 Chapters
			</span>
		</div>

		<div class="mb-10 lg:mb-12">
			<h2
				class="font-heading font-semibold text-[#1D1B2E] tracking-[-0.02em] leading-[1.08]"
				style="font-size: clamp(1.85rem, 3.8vw, 2.75rem); text-wrap: balance;"
			>
				Credentials &amp; Milestones
			</h2>
			<p class="font-body text-sm sm:text-base text-[#55535F] mt-2.5 max-w-2xl">
				Verified foundation in computer science rigor, measurable operational analytics, and shipped
				commercial products.
			</p>
		</div>

		<!-- Modular Pastel-Accented Stencil Ledger -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
			{#each credentials as item, idx}
				{@const isLead = idx === 0}
				<article
					class="rounded-3xl bg-white/82 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 border border-[#1D1B2E]/10 shadow-[0_14px_38px_rgba(29,27,46,0.05)] {isLead
						? 'md:col-span-2'
						: ''}"
				>
					<div>
						<!-- Top Row with Pastel Chapter Indicator -->
						<div
							class="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#1D1B2E]/10"
						>
							<div class="flex items-center gap-3">
								<span
									class="w-8 h-8 rounded-full font-mono text-xs font-semibold text-[#1D1B2E] flex items-center justify-center tabular-nums"
									style="background-color: {item.tint};"
								>
									{item.chapter}
								</span>
								<span class="font-mono text-xs font-medium text-[#1D1B2E] tabular-nums">
									{item.year}
								</span>
							</div>

							<span
								class="font-mono text-[0.68rem] uppercase tracking-[0.12em] {item.statusType ===
								'ongoing'
									? 'text-[#1D1B2E] font-semibold'
									: 'text-[#64626E]'}"
							>
								{item.statusType === 'ongoing' ? 'Active & Ongoing' : 'Shipped Milestone'}
							</span>
						</div>

						<p class="font-mono text-xs uppercase tracking-wider text-[#64626E] mb-1.5">
							{item.institution}
						</p>
						<h3
							class="font-heading font-semibold text-xl sm:text-2xl text-[#1D1B2E] tracking-[-0.015em] leading-snug"
						>
							{item.title}
						</h3>
					</div>

					<p
						class="font-body text-sm sm:text-[0.95rem] text-[#55535F] leading-[1.75] mt-4 {isLead
							? 'max-w-3xl'
							: ''}"
					>
						{item.description}
					</p>
				</article>
			{/each}
		</div>
	</div>
</section>
