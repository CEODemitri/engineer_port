export interface ProjectItem {
	id: number;
	vol: number;
	name: string;
	shortName: string;
	displayLines: [string, string];
	tagline: string;
	description: string;
	pastel: {
		bg: string;
		panel: string;
		washRgba: string;
		accent: string;
	};
	element: {
		kanji: string;
		english: string;
		verticalPhrase: string;
		color: string;
		glassRgba: string;
	};
	category: {
		kanji: string;
		english: string;
	};
	tech: string[];
	techRow: string;
	commitsRow: string;
	activityRow: string;
	editionDate: string;
	liveLink: string;
	codeLink: string;
	thumbnail: string;
	image: string;
	gallery?: string[];
	video?: string;
	metrics?: string;
	role?: string;
	architectureNotes?: string[];
	repoCreatedAt?: string;
	repoPushedAt?: string;
}

export interface CredentialItem {
	chapter: string;
	year: string;
	statusType: 'ongoing' | 'milestone';
	title: string;
	institution: string;
	description: string;
	tint: string;
}

export interface NavItem {
	label: string;
	target: string;
	number: string;
}

export const PORTFOLIO_CONTENT = {
	brand: 'DEMITRI',
	tagline: 'Creative developer marching towards the future',
	hero: {
		name: 'DEMITRI',
		lastName: 'ECHOLS',
		title: 'Creative Developer & Systems Engineer',
		tagline:
			'Designing measurable full-stack products, operations tooling, and applied AI interfaces.',
		ctaWork: 'Discover Work',
		ctaContact: 'Contact Me',
		scrollHint: 'Scroll to Explore',
		location: 'United States · Remote',
		focusAreas: ['Full-Stack Architecture', 'Operations Analytics', 'Applied AI Systems']
	},
	whyMe: {
		sectionNumber: '02',
		sectionTitle: 'Why Me',
		heading: 'I solve business problems, not just write code.',
		paragraphs: [
			"I'm Demitri — a software engineer based in the United States. Before starting my Bachelor's in Software Engineering, I earned over 360 technical certifications from Google, IBM, and LinkedIn Learning. Before I began earning my degree, I ventured into the world of software — I started building.",
			"My background in operations analytics means I approach every project from the angle that matters most to you: measurable results. I don't just write code: I solve the business problem behind it.",
			"Whether you're a startup that needs a full product built fast, or an established team that needs AI integrated into existing systems, I'm the person who ships it — and stays to make sure it works."
		],
		githubUsername: 'CEODemitri',
		fallbackStats: {
			stars: 1,
			commits: 2500,
			repositories: 64,
			publicRepositories: 49,
			languagesCount: 12,
			followers: 1,
			yearsActive: 4
		}
	},
	skills: [
		'TypeScript',
		'SvelteKit',
		'Angular',
		'React',
		'Node.js',
		'Python',
		'AI Integration',
		'REST APIs',
		'GraphQL',
		'PostgreSQL',
		'MongoDB',
		'Docker',
		'AWS',
		'Git',
		'CI/CD',
		'Tailwind CSS',
		'Three.js',
		'GSAP'
	],
	projects: [
		{
			id: 1,
			vol: 1,
			name: 'cydkix(ediX)',
			shortName: 'cydkix(ediX)',
			displayLines: ['cydkix', '(ediX)'],
			tagline: 'Resume Bullet Point Editor For Busy Professionals',
			description:
				'Artificial Intelligence powered web application built to give busy professionals assistance with resume polishing and precision bullet generation.',
			pastel: {
				bg: '#F7C6B2',
				panel: '#FBDDD0',
				washRgba: 'rgba(247, 198, 178, 0.56)',
				accent: '#8E5336'
			},
			element: {
				kanji: '地',
				english: 'Earth',
				verticalPhrase: '大地の鼓動。',
				color: '#8E5336',
				glassRgba: 'rgba(142, 83, 54, 0.36)'
			},
			category: {
				kanji: '界面',
				english: 'UI'
			},
			tech: ['SvelteKit', 'TypeScript', 'Tailwind CSS', 'WebSockets'],
			techRow: 'SvelteKit, TypeScript, Tailwind CSS, WebSockets',
			commitsRow: '428 commits, 36 merges, production release',
			activityRow: '340 days alive, last touched 2 days ago',
			editionDate: '2024.11.14',
			liveLink: 'https://github.com/ceodemitri/cydkix(ediX)',
			codeLink: 'https://github.com/ceodemitri/cydkix(ediX)',
			thumbnail: '/assets/images/project-1-thumb.png',
			image: '/projects/echora-1.png',
			gallery: ['/projects/echora-1.png', '/projects/echora-2.png'],
			metrics: '+26 Bullet Points Revised',
			role: 'Lead Full-Stack & Interface Engineer',
			architectureNotes: [
				'Real-time WebSocket streaming for low-latency bullet refinement and inline diff comparison.',
				'Structured prompt rubric separating impact metrics, action verbs, and role context.',
				'Responsive SvelteKit editorial editor tuned for distraction-free revision sessions.'
			]
		},
		{
			id: 2,
			vol: 2,
			name: 'Kaeps Language Learning App',
			shortName: 'Kaeps',
			displayLines: ['Kaeps', 'language'],
			tagline: 'Interactive web-based premium language learning application.',
			description:
				'High-quality premium lessons for academic enthusiasts learning languages with 3D tactile modules and real-time pronunciation feedback.',
			pastel: {
				bg: '#B7D3F3',
				panel: '#D2E3F8',
				washRgba: 'rgba(183, 211, 243, 0.56)',
				accent: '#1B5B8E'
			},
			element: {
				kanji: '火',
				english: 'Fire',
				verticalPhrase: '情熱の炎。',
				color: '#B83A24',
				glassRgba: 'rgba(184, 58, 36, 0.36)'
			},
			category: {
				kanji: '意匠',
				english: 'Design'
			},
			tech: ['Next.js', 'TypeScript', 'Three.js', 'WebGL'],
			techRow: 'Next.js, TypeScript, Three.js, WebGL',
			commitsRow: '1,140 commits, 92 releases, continuous integration',
			activityRow: '480 days alive, last touched yesterday',
			editionDate: '2024.09.28',
			liveLink: 'https://github.com/ceodemitri/kaeps',
			codeLink: 'https://github.com/ceodemitri/kaeps',
			thumbnail: '/assets/images/project-2-thumb.png',
			image: '/projects/kaeps-1.png',
			gallery: ['/projects/kaeps-1.png', '/projects/kaeps-2.png'],
			metrics: 'Over 1100 Commits alone for this repo, refining like good wine.',
			role: 'Product Designer & Spatial Frontend Architect',
			architectureNotes: [
				'Interactive Three.js tactile study cards coupled with deterministic spaced-repetition scheduling.',
				'Audio cadence analysis pipeline delivering immediate phonetic feedback.',
				'Strict modular TypeScript state machine sustained across 1,140+ iterative commits.'
			]
		},
		{
			id: 3,
			vol: 3,
			name: 'Mika Astrology',
			shortName: 'Mika',
			displayLines: ['Mika', 'astrology'],
			tagline: 'Multi-modal tool used for Astrology, Mythology and Cosmology.',
			description:
				'Powerful full-stack web application calculating real-time planetary ephemerides, astrological charts, and mythological cross-references.',
			pastel: {
				bg: '#BEE5D3',
				panel: '#D7F0E4',
				washRgba: 'rgba(190, 229, 211, 0.56)',
				accent: '#2B8476'
			},
			element: {
				kanji: '水',
				english: 'Water',
				verticalPhrase: '澄明の流波。',
				color: '#1B5B8E',
				glassRgba: 'rgba(27, 91, 142, 0.36)'
			},
			category: {
				kanji: '網際',
				english: 'Web'
			},
			tech: ['React', 'Node.js', 'PostgreSQL', 'FastAPI'],
			techRow: 'React, Node.js, PostgreSQL, FastAPI',
			commitsRow: '129+ commits, production release, CI/CD',
			activityRow: '798 days alive, last touched 6 months ago',
			editionDate: '2024.09.02',
			liveLink: 'https://mika-sigma.vercel.app',
			codeLink: 'https://github.com/ceodemitri/mika',
			thumbnail: '/assets/images/project-3-thumb.png',
			image: '/projects/mika-1.png',
			gallery: ['/projects/mika-1.png', '/projects/mika-2.png'],
			metrics: 'Automated 15+ weekly operational hours per team',
			role: 'Full-Stack & Computational Systems Developer',
			architectureNotes: [
				'FastAPI astronomical calculation engine computing real-time planetary ephemerides and lunar maps.',
				'PostgreSQL relational indexing across historical celestial cycles and mythological archetypes.',
				'Interactive visual chart views deployed continuously to production.'
			],
			repoCreatedAt: '2024-09-02T14:06:42Z',
			repoPushedAt: '2026-05-10T20:29:29Z'
		},
		{
			id: 4,
			vol: 4,
			name: 'Savor Culinary AI',
			shortName: 'Savor',
			displayLines: ['Savor', 'culinary'],
			tagline: 'Premium scrap food recipe and culinary idea generator.',
			description:
				'Instantly turns pantry surplus into gourmet recipes and ideas using smart generative culinary modeling.',
			pastel: {
				bg: '#F6E3A1',
				panel: '#FAEDC4',
				washRgba: 'rgba(246, 227, 161, 0.56)',
				accent: '#8E5336'
			},
			element: {
				kanji: '風',
				english: 'Air',
				verticalPhrase: '自由の旋風。',
				color: '#2B8476',
				glassRgba: 'rgba(43, 132, 118, 0.36)'
			},
			category: {
				kanji: '開発',
				english: 'Software'
			},
			tech: ['Flutter', 'AI Integration', 'Tailwind CSS', 'Firestore'],
			techRow: 'Flutter, AI Integration, Tailwind CSS, Firestore',
			commitsRow: '470 commits, 28 releases, cloud architecture',
			activityRow: '210 days alive, last touched 1 week ago',
			editionDate: '2024.03.19',
			liveLink: 'https://github.com/ceodemitri/4savor',
			codeLink: 'https://github.com/ceodemitri/4savor',
			thumbnail: '/assets/images/project-4-thumb.png',
			image: '/projects/4savor.png',
			gallery: ['/projects/4savor.png', '/4savor-poster.png'],
			video: '/4savor.mp4',
			metrics: 'Over 2000 recipes generated.',
			role: 'Mobile & Generative AI Systems Engineer',
			architectureNotes: [
				'Multimodal ingredient inventory parser mapping leftover items to balanced flavor profiles.',
				'Firestore cloud sync preserving saved household pantries and step-by-step cookbooks.',
				'Cross-platform mobile-first experience scaling past 2,000 generated culinary plans.'
			]
		}
	] as ProjectItem[],
	credentials: [
		{
			chapter: '01',
			year: '2025 — PRESENT',
			statusType: 'ongoing',
			title: "Bachelor's in Software Engineering",
			institution: 'Western Governors University',
			description:
				'Actively pursuing degree coursework with an ongoing focus on distributed systems, algorithms, secure software lifecycles, and advanced computer science foundations.',
			tint: '#BEE5D3'
		},
		{
			chapter: '02',
			year: '2024 — ONGOING',
			statusType: 'ongoing',
			title: 'Operations Analytics Background',
			institution: 'Enterprise Operations & Systems',
			description:
				'A permanent, daily engineering practice: continuously driving measurable business results through data-driven architecture, root-cause optimization, and performance KPIs.',
			tint: '#CDBBF2'
		},
		{
			chapter: '03',
			year: '2023 — ONGOING',
			statusType: 'ongoing',
			title: '360+ Technical Certifications',
			institution: 'Google, IBM, and LinkedIn Learning',
			description:
				'An ongoing commitment to continuous learning: constantly pursuing new certifications, mastering cutting-edge cloud architectures, AI models, and full-stack disciplines.',
			tint: '#F7C6B2'
		},
		{
			chapter: '04',
			year: '2021',
			statusType: 'milestone',
			title: 'First Production Deployment',
			institution: 'Independent Client Delivery',
			description:
				'Shipped first full-stack production application serving commercial users with 99.9% uptime.',
			tint: '#B7D3F3'
		},
		{
			chapter: '05',
			year: '2020',
			statusType: 'milestone',
			title: 'Started Building',
			institution: 'Self-Directed Engineering',
			description:
				"Didn't wait for a degree — immersed into systems programming, open source, and shipping functional software.",
			tint: '#F6E3A1'
		}
	] as CredentialItem[],
	contact: {
		sectionNumber: '05',
		sectionTitle: 'Contact',
		heading: "Let's build the future together.",
		email: 'iprogramidesign@gmail.com',
		phone: '+1 (555) 123-4567',
		socials: [
			{
				label: 'GitHub',
				url: 'https://github.com/ceodemitri',
				handle: 'ceodemitri'
			},
			{
				label: 'LinkedIn',
				url: 'https://www.linkedin.com/in/demitri-echols-391225282/',
				handle: 'Demitri Echols'
			},
			{
				label: 'Twitter/X',
				url: 'https://x.com/iprogramidesign',
				handle: '@iprogramidesign'
			}
		]
	},
	navLinks: [
		{ label: 'Showcase', target: '#home', number: '01' },
		{ label: 'Approach', target: '#why-me', number: '02' },
		{ label: 'Projects', target: '#skills-projects', number: '03' },
		{ label: 'Trajectory', target: '#credentials', number: '04' },
		{ label: 'Contact', target: '#contact', number: '05' }
	] as NavItem[]
};
