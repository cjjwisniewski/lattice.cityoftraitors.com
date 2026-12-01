<script lang="ts">
	export let size = '1.75rem';
	export let className = '';
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 100 100"
	fill="none"
	shape-rendering="geometricPrecision"
	class={className}
	aria-hidden="true"
>
	<polygon
		points="50,9 91,50 50,91 9,50"
		stroke="currentColor"
		stroke-width="4.8"
		stroke-linejoin="miter"
	/>
	<line x1="29.5" y1="29.5" x2="41.5" y2="41.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="58.5" y1="58.5" x2="70.5" y2="70.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="70.5" y1="29.5" x2="58.5" y2="41.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="41.5" y1="58.5" x2="29.5" y2="70.5" stroke="currentColor" stroke-width="3.8" />
	<path
		fill="currentColor"
		fill-rule="evenodd"
		d="M 50 33 L 67 50 L 50 67 L 33 50 Z M 50 42 L 58 50 L 50 58 L 42 50 Z"
	/>
</svg>
