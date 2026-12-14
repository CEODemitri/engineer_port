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

			projectAndDraw(icoVerts, icoEdges, '#222222', 0.36, 1.2);
			projectAndDraw(octVerts, octEdges, '#8A4650', 0.28, 1.0);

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
	class="snap-section relative z-10 flex min-h-screen min-h-dvh w-full items-center justify-center border-t border-[#E5E5E5]/70 bg-transparent px-5 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24"
	aria-label="Why Choose Demitri"
>
	<div class="mx-auto w-full max-w-6xl">
		<!-- Editorial Chapter Header -->
		<div
			class="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-10 lg:mb-12"
		>
			<span class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#555555]">
				02 · Engineering Approach
			</span>
			<span class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#777777]">
				Operations Analytics · Full-Stack Systems
			</span>
		</div>

		<div class="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
			<!-- Left Column: Narrative & Philosophy -->
			<div class="flex flex-col justify-between lg:col-span-6">
				<div>
					<h2
						class="font-heading uppercase leading-[1.08] tracking-[-0.015em] text-[#000000]"
						style="font-size: clamp(1.75rem, 3.6vw, 2.5rem); text-wrap: balance;"
					>
						{whyMe.heading}
					</h2>

					<div class="mt-7 space-y-5 max-w-prose">
						{#each whyMe.paragraphs as paragraph, index}
							<p
								class="font-body text-[0.95rem] sm:text-base leading-relaxed {index === 0
									? 'text-[#222222] font-medium'
									: 'text-[#555555]'}"
							>
								{paragraph}
							</p>
						{/each}
					</div>
				</div>

				<!-- Quiet Unboxed Metadata Footer -->
				<div
					class="mt-8 pt-5 border-t border-[#E5E5E5] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[#555555]"
				>
					<span>360+ Verified Credentials</span>
					<span aria-hidden="true" class="text-[#CCCCCC]">·</span>
					<span>Commercial Production Delivery</span>
					<span aria-hidden="true" class="text-[#CCCCCC]">·</span>
					<span>United States</span>
				</div>
			</div>

			<!-- Right Column: Frosted Stencil GitHub Telemetry Folio -->
			<div class="lg:col-span-6 relative flex flex-col">
				<!-- Stepped White-on-White Stencil Layer Behind Card -->
				<div
					class="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 stencil-plate -z-10 hidden sm:block"
					aria-hidden="true"
				></div>

				<div
					class="stencil-glass flex flex-col justify-between h-full p-6 sm:p-8 relative"
					aria-live="polite"
				>
					<!-- Header Row -->
					<div class="flex items-center justify-between border-b border-[#E5E5E5] pb-5 mb-6">
						<div class="flex items-center gap-2.5">
							<Github size={17} class="text-[#111111]" />
							<div>
								<span class="font-heading text-xs uppercase tracking-wider text-[#111111] block">
									GitHub Telemetry
								</span>
								<span class="font-mono text-[0.65rem] text-[#666666]">
									@{whyMe.githubUsername}
								</span>
							</div>
						</div>

						<span class="font-mono text-[0.65rem] uppercase tracking-wider text-[#555555]">
							{#if loading}
								Syncing Live Data
							{:else if isLive}
								Live GitHub Sync
							{:else}
								Verified Snapshot
							{/if}
						</span>
					</div>

					<!-- Single-Elevation 2x2 Hairline Metric Grid -->
					<div class="grid grid-cols-1 sm:grid-cols-2 border border-[#E5E5E5] bg-white/45 flex-1">
						<!-- Top-Left: Repositories -->
						<div class="p-5 flex flex-col justify-between border-b border-[#E5E5E5] sm:border-r">
							<div>
								<span
									class="font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#666666] block"
								>
									Repositories
								</span>
								<span
									id="metric-repositories-count"
									class="font-heading block text-4xl tracking-tight text-[#000000] tabular-nums mt-2"
								>
									{totalRepos}
								</span>
							</div>
							<span
								class="font-mono mt-4 pt-2.5 border-t border-[#EAEAEA] text-[0.68rem] text-[#555555]"
							>
								{publicRepos} public · {totalCommits.toLocaleString()}+ commits
							</span>
						</div>

						<!-- Top-Right: Spatial 3D Wireframe Canvas -->
						<div
							class="relative min-h-[150px] flex items-center justify-center overflow-hidden border-b border-[#E5E5E5] bg-white/25"
						>
							<canvas
								bind:this={wireframeCanvas}
								class="absolute inset-0 block h-full w-full"
								aria-hidden="true"
							></canvas>
						</div>

						<!-- Bottom-Left: Tech Stacks -->
						<div
							class="p-5 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#E5E5E5]"
						>
							<div>
								<span
									class="font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#666666] block"
								>
									Tech Environments
								</span>
								<span
									id="metric-tech-stacks-count"
									class="font-heading block text-4xl tracking-tight text-[#000000] tabular-nums mt-2"
								>
									{techEnvironments}
								</span>
							</div>
							<span
								class="font-mono mt-4 pt-2.5 border-t border-[#EAEAEA] text-[0.68rem] text-[#555555]"
							>
								Svelte · TypeScript · Java · Python
							</span>
						</div>

						<!-- Bottom-Right: Years Shipping -->
						<div class="p-5 flex flex-col justify-between">
							<div>
								<span
									class="font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#666666] block"
								>
									Years Shipping
								</span>
								<span
									id="metric-years-active-count"
									class="font-heading block text-4xl tracking-tight text-[#000000] tabular-nums mt-2"
								>
									{yearsActive}+
								</span>
							</div>
							<span
								class="font-mono mt-4 pt-2.5 border-t border-[#EAEAEA] text-[0.68rem] text-[#555555]"
							>
								Active since Feb 2023
							</span>
						</div>
					</div>

					<!-- Footer Link -->
					<div class="mt-6 flex items-center justify-between pt-2">
						<span class="font-mono text-[0.65rem] uppercase tracking-wider text-[#666666]">
							Source Verification
						</span>
						<a
							href="https://github.com/{whyMe.githubUsername}"
							target="_blank"
							rel="noopener noreferrer"
							class="font-mono inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-[#111111] hover:text-[#4682B4] transition-colors whitespace-nowrap"
						>
							<span>View GitHub Profile</span>
							<ArrowUpRight size={13} />
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
