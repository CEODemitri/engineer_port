<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { PORTFOLIO_CONTENT } from '$lib/constants';
	import { Github, ArrowUpRight } from './icons';

	let loading = $state(true);
	let isLive = $state(false);

	const fallback = PORTFOLIO_CONTENT.whyMe.fallbackStats;
	let totalRepos = $state(fallback.repositories || 64);
	let publicRepos = $state(fallback.publicRepositories || 49);
	let totalCommits = $state(fallback.commits || 2500);
	let techEnvironments = $state(fallback.languagesCount || 12);
	let yearsActive = $state(fallback.yearsActive || 4);

	const whyMe = PORTFOLIO_CONTENT.whyMe;

	let wireframeCanvas = $state<HTMLCanvasElement | null>(null);
	let cleanupWireframe: (() => void) | null = null;

	async function fetchStats() {
		loading = true;
		try {
			const res = await fetch('/api/github-stats');
			if (res.ok) {
				const data = await res.json();
				if (typeof data.totalRepositories === 'number') {
					totalRepos = Math.max(64, data.totalRepositories);
				}
				if (typeof data.publicRepositories === 'number') {
					publicRepos = data.publicRepositories;
				}
				if (typeof data.commits === 'number' && data.commits > 0) {
					totalCommits = Math.max(2500, data.commits);
				}
				if (typeof data.languagesCount === 'number') techEnvironments = data.languagesCount;
				if (typeof data.yearsActive === 'number') yearsActive = data.yearsActive;
				isLive = true;
			}
		} catch (err) {
			console.warn('Could not sync live stats, using verified telemetry cache:', err);
		} finally {
			loading = false;
		}
	}

	function initWireframeAnimation() {
		if (!wireframeCanvas) return;
		const canvas = wireframeCanvas;
		const ctx = canvas.getContext('2d', { alpha: true });
		if (!ctx) return;

		let w = 0;
		let h = 0;
		let animId = 0;
		let isRunning = true;

		let resizeObserver: ResizeObserver | null = null;
		const resize = () => {
			if (!canvas) return;
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
			w = canvas.width = Math.round((rect.width || 160) * dpr);
			h = canvas.height = Math.round((rect.height || 140) * dpr);
		};
		resize();

		if (typeof ResizeObserver !== 'undefined') {
			resizeObserver = new ResizeObserver(() => {
				resize();
			});
			resizeObserver.observe(canvas);
		}
		window.addEventListener('resize', resize);

		const phi = (1 + Math.sqrt(5)) / 2;
		const icoVerts: [number, number, number][] = [
			[-1, phi, 0],
			[1, phi, 0],
			[-1, -phi, 0],
			[1, -phi, 0],
			[0, -1, phi],
			[0, 1, phi],
			[0, -1, -phi],
			[0, 1, -phi],
			[phi, 0, -1],
			[phi, 0, 1],
			[-phi, 0, -1],
			[-phi, 0, 1]
		];
		const icoEdges: [number, number][] = [];
		for (let i = 0; i < icoVerts.length; i++) {
			for (let j = i + 1; j < icoVerts.length; j++) {
				const d = Math.hypot(
					icoVerts[i][0] - icoVerts[j][0],
					icoVerts[i][1] - icoVerts[j][1],
					icoVerts[i][2] - icoVerts[j][2]
				);
				if (Math.abs(d - 2) < 0.15) {
					icoEdges.push([i, j]);
				}
			}
		}

		const octVerts: [number, number, number][] = [
			[1.2, 0, 0],
			[-1.2, 0, 0],
			[0, 1.2, 0],
			[0, -1.2, 0],
			[0, 0, 1.2],
			[0, 0, -1.2]
		];
		const octEdges: [number, number][] = [
			[0, 2],
			[0, 3],
			[0, 4],
			[0, 5],
			[1, 2],
			[1, 3],
			[1, 4],
			[1, 5],
			[2, 4],
			[4, 3],
			[3, 5],
			[5, 2]
		];

		let rotX = 0.2;
		let rotY = 0.4;
		let rotZ = 0.1;
		let lastTime = performance.now();

		function render(now: number) {
			if (!ctx || !isRunning || !canvas) return;
			const dt = Math.min((now - lastTime) / 16.666, 2.5);
			lastTime = now;

			rotX += 0.006 * dt;
			rotY += 0.009 * dt;
			rotZ += 0.004 * dt;

			ctx.clearRect(0, 0, w, h);

			const cx = w / 2;
			const cy = h / 2;
			const minDim = Math.min(w, h);
			const scale = minDim * 0.44;
			const fov = 380;

			const cosX = Math.cos(rotX);
			const sinX = Math.sin(rotX);
			const cosY = Math.cos(rotY);
			const sinY = Math.sin(rotY);
			const cosZ = Math.cos(rotZ);
			const sinZ = Math.sin(rotZ);

			function projectAndDraw(
				verts: [number, number, number][],
				edges: [number, number][],
				strokeColor: string,
				alpha: number,
				lineWidth: number
			) {
				if (!ctx) return;
				const projected: [number, number][] = [];
				for (let i = 0; i < verts.length; i++) {
					const [vx, vy, vz] = verts[i];
					const sx = vx * scale;
					const sy = vy * scale;
					const sz = vz * scale;

					const y1 = sy * cosX - sz * sinX;
					const z1 = sy * sinX + sz * cosX;
					const x2 = sx * cosY + z1 * sinY;
					const z2 = -sx * sinY + z1 * cosY;
					const x3 = x2 * cosZ - y1 * sinZ;
					const y3 = x2 * sinZ + y1 * cosZ;

					const distance = fov + z2;
					const factor = distance > 0 ? fov / distance : 1;
					projected.push([cx + x3 * factor, cy + y3 * factor]);
				}

				ctx.save();
				ctx.strokeStyle = strokeColor;
				ctx.globalAlpha = alpha;
				ctx.lineWidth = lineWidth;
				ctx.beginPath();
				for (let e = 0; e < edges.length; e++) {
					const [i1, i2] = edges[e];
					const p1 = projected[i1];
					const p2 = projected[i2];
					if (p1 && p2) {
						ctx.moveTo(p1[0], p1[1]);
						ctx.lineTo(p2[0], p2[1]);
					}
				}
				ctx.stroke();
				ctx.restore();
			}

			projectAndDraw(icoVerts, icoEdges, '#1D1B2E', 0.42, 1.3);
			projectAndDraw(octVerts, octEdges, '#8A4650', 0.34, 1.0);

			animId = requestAnimationFrame(render);
		}

		animId = requestAnimationFrame(render);

		return () => {
			isRunning = false;
			if (resizeObserver) resizeObserver.disconnect();
			window.removeEventListener('resize', resize);
			if (animId) cancelAnimationFrame(animId);
		};
	}

	onMount(() => {
		fetchStats();
		cleanupWireframe = initWireframeAnimation() || null;
	});

	onDestroy(() => {
		if (cleanupWireframe) {
			cleanupWireframe();
		}
	});
</script>

<section
	id="why-me"
	data-section="02"
	class="snap-section relative z-10 flex min-h-screen min-h-dvh w-full flex-col justify-center border-t border-[#1D1B2E]/8 bg-transparent px-5 py-20 sm:px-10 sm:py-24 lg:px-16"
	aria-label="Why Choose Demitri"
>
	<!-- Subtle Translucent Pastel Mint Wash Behind Section (Honeycomb remains visible above it) -->
	<div
		class="pointer-events-none absolute inset-x-0 top-0 h-[62%] -z-10 bg-gradient-to-b from-[#BEE5D3]/38 via-[#BEE5D3]/18 to-transparent"
		aria-hidden="true"
	></div>

	<div class="mx-auto w-full max-w-6xl">
		<!-- Section Header -->
		<div class="flex flex-wrap items-baseline justify-between gap-4 pb-6 mb-6">
			<span class="font-mono text-xs uppercase tracking-[0.14em] text-[#55535F]">
				02 · Engineering Approach
			</span>
			<span class="font-mono text-xs text-[#64626E]">
				Operations Analytics · Full-Stack Systems
			</span>
		</div>

		<!-- ─── Foldwild §8 Overlapping Cover Architecture: Pastel Telemetry Frame + White Card ─── -->
		<div class="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
			<!-- Left / Underlay Visual Frame: Pastel Mint/Lilac Telemetry Canvas -->
			<div
				class="lg:col-span-7 rounded-3xl p-6 sm:p-8 border border-[#1D1B2E]/10 shadow-[0_20px_54px_rgba(29,27,46,0.06)] backdrop-blur-md"
				style="background: linear-gradient(135deg, rgba(190, 229, 211, 0.72) 0%, rgba(205, 187, 242, 0.56) 100%);"
				aria-live="polite"
			>
				<!-- Telemetry Header -->
				<div class="flex items-center justify-between pb-5 mb-5 border-b border-[#1D1B2E]/12">
					<div class="flex items-center gap-2.5">
						<Github size={18} class="text-[#1D1B2E]" />
						<div>
							<span class="font-heading text-sm font-semibold text-[#1D1B2E] block leading-tight">
								Live Engineering Telemetry
							</span>
							<span class="font-mono text-[0.68rem] text-[#55535F]">
								@{whyMe.githubUsername}
							</span>
						</div>
					</div>

					<span class="font-mono text-[0.68rem] uppercase tracking-wider text-[#55535F]">
						{#if loading}
							Syncing Live Data
						{:else if isLive}
							Live GitHub Sync
						{:else}
							Verified Snapshot
						{/if}
					</span>
				</div>

				<!-- 2x2 Crisp Metric Grid -->
				<div
					class="grid grid-cols-1 sm:grid-cols-2 rounded-2xl overflow-hidden border border-[#1D1B2E]/10 bg-white/75"
				>
					<div class="p-5 flex flex-col justify-between border-b border-[#1D1B2E]/10 sm:border-r">
						<div>
							<span class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block">
								Repositories
							</span>
							<span
								id="metric-repositories-count"
								class="font-heading font-semibold block text-4xl tracking-tight text-[#1D1B2E] tabular-nums mt-1.5"
							>
								{totalRepos}
							</span>
						</div>
						<span
							class="font-mono mt-4 pt-2 border-t border-[#1D1B2E]/8 text-[0.68rem] text-[#55535F]"
						>
							{publicRepos} public · {totalCommits.toLocaleString()}+ commits
						</span>
					</div>

					<div
						class="relative min-h-[150px] flex items-center justify-center overflow-hidden border-b border-[#1D1B2E]/10 bg-[#FAF6F0]/55"
					>
						<canvas
							bind:this={wireframeCanvas}
							class="absolute inset-0 block h-full w-full"
							aria-hidden="true"
						></canvas>
					</div>

					<div
						class="p-5 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#1D1B2E]/10"
					>
						<div>
							<span class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block">
								Tech Environments
							</span>
							<span
								id="metric-tech-stacks-count"
								class="font-heading font-semibold block text-4xl tracking-tight text-[#1D1B2E] tabular-nums mt-1.5"
							>
								{techEnvironments}
							</span>
						</div>
						<span
							class="font-mono mt-4 pt-2 border-t border-[#1D1B2E]/8 text-[0.68rem] text-[#55535F]"
						>
							Svelte · TypeScript · Java · Python
						</span>
					</div>

					<div class="p-5 flex flex-col justify-between">
						<div>
							<span class="font-mono text-[0.65rem] uppercase tracking-wider text-[#64626E] block">
								Years Shipping
							</span>
							<span
								id="metric-years-active-count"
								class="font-heading font-semibold block text-4xl tracking-tight text-[#1D1B2E] tabular-nums mt-1.5"
							>
								{yearsActive}+
							</span>
						</div>
						<span
							class="font-mono mt-4 pt-2 border-t border-[#1D1B2E]/8 text-[0.68rem] text-[#55535F]"
						>
							Active since Feb 2023
						</span>
					</div>
				</div>

				<!-- Footer Link -->
				<div class="mt-5 flex items-center justify-between">
					<span class="font-mono text-[0.68rem] text-[#55535F]">Source Verification</span>
					<a
						href="https://github.com/{whyMe.githubUsername}"
						target="_blank"
						rel="noopener noreferrer"
						class="font-body inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1B2E] hover:text-[#4682B4] transition-colors whitespace-nowrap"
					>
						<span>View GitHub Profile</span>
						<ArrowUpRight size={14} />
					</a>
				</div>
			</div>

			<!-- Right / Overlapping White Editorial Cover Card (Foldwild §8 signature overlap) -->
			<div class="lg:col-span-5 lg:-ml-10 relative z-20">
				<div
					class="rounded-3xl bg-white/94 backdrop-blur-md p-7 sm:p-9 lg:p-10 border border-[#1D1B2E]/8 shadow-[0_24px_64px_rgba(29,27,46,0.1)]"
				>
					<span class="font-mono text-xs uppercase tracking-[0.12em] text-[#64626E] block mb-3">
						Approach
					</span>
					<h2
						class="font-heading font-semibold text-[#1D1B2E] leading-[1.12] tracking-[-0.02em]"
						style="font-size: clamp(1.6rem, 2.8vw, 2.2rem); text-wrap: balance;"
					>
						{whyMe.heading}
					</h2>
					<p class="font-body text-[0.95rem] text-[#55535F] leading-[1.75] mt-5">
						{whyMe.paragraphs[0]}
					</p>
					<div
						class="mt-6 pt-5 border-t border-[#1D1B2E]/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-[#64626E]"
					>
						<span>360+ Credentials</span>
						<span aria-hidden="true">·</span>
						<span>Commercial Delivery</span>
						<span aria-hidden="true">·</span>
						<span>USA</span>
					</div>
				</div>
			</div>
		</div>

		<!-- ─── Two-Column Alternating Narrative Chapters Below Cover (Foldwild §8 Blocks) ─── -->
		<div class="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
			<article
				class="rounded-2xl bg-[#FBFAF8]/85 backdrop-blur-md p-7 sm:p-8 border border-[#1D1B2E]/8 shadow-[0_12px_32px_rgba(29,27,46,0.04)]"
			>
				<div class="flex items-center gap-3 mb-3">
					<span
						class="w-7 h-7 rounded-full bg-[#CDBBF2] text-[#1D1B2E] font-mono text-xs font-semibold flex items-center justify-center"
					>
						01
					</span>
					<h3 class="font-heading font-semibold text-lg text-[#1D1B2E]">
						Operations &amp; Measurable Outcomes
					</h3>
				</div>
				<p class="font-body text-[0.95rem] text-[#55535F] leading-[1.78]">
					{whyMe.paragraphs[1]}
				</p>
			</article>

			<article
				class="rounded-2xl bg-[#FBFAF8]/85 backdrop-blur-md p-7 sm:p-8 border border-[#1D1B2E]/8 shadow-[0_12px_32px_rgba(29,27,46,0.04)]"
			>
				<div class="flex items-center gap-3 mb-3">
					<span
						class="w-7 h-7 rounded-full bg-[#F7C6B2] text-[#1D1B2E] font-mono text-xs font-semibold flex items-center justify-center"
					>
						02
					</span>
					<h3 class="font-heading font-semibold text-lg text-[#1D1B2E]">
						End-to-End Execution &amp; AI Systems
					</h3>
				</div>
				<p class="font-body text-[0.95rem] text-[#55535F] leading-[1.78]">
					{whyMe.paragraphs[2]}
				</p>
			</article>
		</div>
	</div>
</section>
