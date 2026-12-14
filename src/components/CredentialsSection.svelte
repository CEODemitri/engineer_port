<script lang="ts">
	import { PORTFOLIO_CONTENT } from '$lib/constants';

	const credentials = PORTFOLIO_CONTENT.credentials;
</script>

<section
	id="credentials"
	data-section="04"
	class="snap-section relative min-h-screen min-h-dvh w-full flex items-center justify-center px-5 sm:px-10 lg:px-16 py-16 sm:py-20 lg:py-24 z-10 bg-transparent border-t border-[#E5E5E5]/70"
	aria-label="Credentials and Trajectory"
>
	<div class="max-w-6xl w-full mx-auto">
		<!-- Editorial Chapter Header -->
		<div
			class="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-10"
		>
			<span class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#555555]">
				04 · Verified Trajectory
			</span>
			<span
				class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#777777] tabular-nums"
			>
				2020 — Present · 05 Chapters
			</span>
		</div>

		<!-- Section Display Heading -->
		<div class="mb-10 lg:mb-12">
			<h2
				class="font-heading text-[#000000] tracking-[-0.015em] uppercase leading-[1.08]"
				style="font-size: clamp(1.75rem, 3.6vw, 2.5rem); text-wrap: balance;"
			>
				Engineering Trajectory
			</h2>
			<p class="font-body text-sm sm:text-base text-[#555555] mt-2.5 max-w-2xl">
				Verified foundation in technical rigor, measurable operational impact, and shipped
				commercial code.
			</p>
		</div>

		<!-- 2-Column Swiss Modular Stencil Ledger (Lead plate + symmetrical 2x2 grid) -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
			{#each credentials as item, idx}
				{@const isLead = idx === 0}
				<div class="relative flex flex-col {isLead ? 'md:col-span-2' : ''}">
					<!-- Tactile Stepped Stencil Layer Behind Plate -->
					<div
						class="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 stencil-plate -z-10 hidden sm:block"
						aria-hidden="true"
					></div>

					<article
						class="stencil-glass p-6 sm:p-7 flex flex-col justify-between h-full transition-all duration-200 hover:border-[#B76E79] hover:-translate-y-0.5"
					>
						<div>
							<!-- Top Metadata Strip (Unboxed, tabular numerals, separated by dot) -->
							<div
								class="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#EAEAEA] pb-3 mb-4"
							>
								<div
									class="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.12em]"
								>
									<span class="font-bold text-[#8A4650] tabular-nums">{item.chapter}</span>
									<span aria-hidden="true" class="text-[#CCCCCC]">·</span>
									<span class="text-[#111111] font-medium tabular-nums">{item.year}</span>
								</div>

								<span
									class="font-mono text-[0.62rem] uppercase tracking-[0.12em] {item.statusType ===
									'ongoing'
										? 'text-[#8A4650] font-semibold'
										: 'text-[#666666]'}"
								>
									{item.statusType === 'ongoing' ? 'Active & Ongoing' : 'Shipped Milestone'}
								</span>
							</div>

							<!-- Institution & Title -->
							<p class="font-mono text-[0.68rem] uppercase tracking-wider text-[#666666] mb-1">
								{item.institution}
							</p>
							<h3
								class="font-heading text-lg sm:text-xl text-[#000000] uppercase tracking-tight leading-snug"
							>
								{item.title}
							</h3>
						</div>

						<!-- Description -->
						<p
							class="font-body text-sm sm:text-[0.94rem] text-[#444444] leading-relaxed mt-3.5 {isLead
								? 'max-w-3xl'
								: ''}"
						>
							{item.description}
						</p>
					</article>
				</div>
			{/each}
		</div>
	</div>
</section>
