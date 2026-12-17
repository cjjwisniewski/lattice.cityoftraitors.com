<script context="module" lang="ts">
	export type IconName =
		| 'activity'
		| 'arrows-rotate'
		| 'bullhorn'
		| 'chart-bar'
		| 'chart-line'
		| 'check'
		| 'chevron-down'
		| 'chevron-right'
		| 'chevron-up'
		| 'circle-exclamation'
		| 'circle-info'
		| 'cloud-arrow-down'
		| 'cloud-arrow-up'
		| 'copy'
		| 'desktop'
		| 'discord'
		| 'file-lines'
		| 'flask'
		| 'floppy-disk'
		| 'id-card'
		| 'key'
		| 'layer-group'
		| 'link'
		| 'lock'
		| 'magnifying-glass'
		| 'moon'
		| 'pen'
		| 'plug'
		| 'plus'
		| 'right-from-bracket'
		| 'rotate'
		| 'shield'
		| 'shield-halved'
		| 'sitemap'
		| 'sliders'
		| 'sun'
		| 'table-cells'
		| 'trash'
		| 'triangle-exclamation'
		| 'trophy'
		| 'user'
		| 'users'
		| 'wifi'
		| 'xmark';
</script>

<script lang="ts">
	export let name: IconName;
	export let size: string | number = '1em';
	export let spin = false;
	export let className = '';
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.65"
	stroke-linecap="round"
	stroke-linejoin="round"
	class={`lattice-icon ${className}`.trim()}
	class:spin
	aria-hidden="true"
>
	{#if name === 'activity'}
		<path d="M22 12h-4l-3 9L9 3l-3 9H2" />
	{:else if name === 'arrows-rotate'}
		<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
		<path d="M3 3v5h5" />
		<path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
		<path d="M16 16h5v5" />
	{:else if name === 'bullhorn'}
		<path d="m3 11 18-5v12L3 14v-3Z" />
		<path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
	{:else if name === 'chart-bar'}
		<path d="M3 3v18h18" />
		<rect x="7" y="12" width="3" height="6" rx="0.5" />
		<rect x="12.5" y="7" width="3" height="11" rx="0.5" />
		<rect x="18" y="4" width="3" height="14" rx="0.5" />
	{:else if name === 'chart-line'}
		<path d="M3 3v18h18" />
		<path d="m7 15 4-4 3 3 6-7" />
	{:else if name === 'check'}
		<path d="M20 6 9 17l-5-5" />
	{:else if name === 'chevron-down'}
		<path d="m6 9 6 6 6-6" />
	{:else if name === 'chevron-right'}
		<path d="m9 18 6-6-6-6" />
	{:else if name === 'chevron-up'}
		<path d="m18 15-6-6-6 6" />
	{:else if name === 'circle-exclamation'}
		<circle cx="12" cy="12" r="9.5" />
		<path d="M12 7.5v5.5" />
		<circle cx="12" cy="16.25" r="0.6" fill="currentColor" stroke="none" />
	{:else if name === 'circle-info'}
		<circle cx="12" cy="12" r="9.5" />
		<path d="M12 11v5.5" />
		<circle cx="12" cy="7.75" r="0.65" fill="currentColor" stroke="none" />
	{:else if name === 'cloud-arrow-down'}
		<path d="M8 17.5H6.5A4.5 4.5 0 0 1 5.6 8.6a6 6 0 0 1 11.7-1.4A4.5 4.5 0 0 1 18.5 16H16" />
		<path d="M12 12v8" />
		<path d="m9 17 3 3 3-3" />
	{:else if name === 'cloud-arrow-up'}
		<path d="M8 17.5H6.5A4.5 4.5 0 0 1 5.6 8.6a6 6 0 0 1 11.7-1.4A4.5 4.5 0 0 1 18.5 16H16" />
		<path d="M12 20v-8" />
		<path d="m9 15 3-3 3 3" />
	{:else if name === 'copy'}
		<rect x="9" y="9" width="11" height="11" rx="1.5" />
		<path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
	{:else if name === 'desktop'}
		<rect x="2.5" y="4" width="19" height="13" rx="1.5" />
		<path d="M8.5 20.5h7" />
		<path d="M12 17v3.5" />
	{:else if name === 'discord'}
		<path
			fill="currentColor"
			stroke="none"
			d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z"
		/>
	{:else if name === 'file-lines'}
		<path d="M14 2.5H6.5A1.5 1.5 0 0 0 5 4v16a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20V7.5Z" />
		<path d="M14 2.5V7.5h5" />
		<path d="M9 12.5h6" />
		<path d="M9 16.5h6" />
	{:else if name === 'flask'}
		<path d="M9 3h6" />
		<path d="M10 3v5.5L4.8 17.8A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3.2L14 8.5V3" />
		<path d="M7.5 15h9" />
	{:else if name === 'floppy-disk'}
		<path
			d="M5 3.5h11.5L20.5 7.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5Z"
		/>
		<path d="M7.5 3.5V9h8V3.5" />
		<rect x="7.5" y="13.5" width="9" height="7" />
	{:else if name === 'id-card'}
		<rect x="2.5" y="5" width="19" height="14" rx="1.5" />
		<circle cx="8.5" cy="10.5" r="2" />
		<path d="M5.5 16a3 3 0 0 1 6 0" />
		<path d="M14 10h4.5" />
		<path d="M14 14h3.5" />
	{:else if name === 'key'}
		<circle cx="8" cy="15" r="4" />
		<path d="M11 12 20 3" />
		<path d="m17 6 2.5 2.5" />
		<path d="m14.5 8.5 2 2" />
	{:else if name === 'layer-group'}
		<path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
		<path d="m3 12 9 4.5 9-4.5" />
		<path d="m3 16.5 9 4.5 9-4.5" />
	{:else if name === 'link'}
		<path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.22" />
		<path d="M14 11a5 5 0 0 0-7.07 0L4.81 13.12a5 5 0 0 0 7.07 7.07l1.41-1.41" />
	{:else if name === 'lock'}
		<rect x="4.5" y="11" width="15" height="9.5" rx="1.5" />
		<path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
	{:else if name === 'magnifying-glass'}
		<circle cx="11" cy="11" r="7" />
		<path d="m20.5 20.5-4.35-4.35" />
	{:else if name === 'moon'}
		<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.5 6.5 0 0 0 11 11Z" />
	{:else if name === 'plug'}
		<path d="M9 3v5" />
		<path d="M15 3v5" />
		<path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
		<path d="M12 17v4" />
	{:else if name === 'pen'}
		<path d="M17 3.5a2.12 2.12 0 0 1 3 3L7.5 19l-4 1 1-4Z" />
	{:else if name === 'plus'}
		<path d="M12 5v14" />
		<path d="M5 12h14" />
	{:else if name === 'right-from-bracket'}
		<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
		<path d="m16 17 5-5-5-5" />
		<path d="M21 12H9" />
	{:else if name === 'rotate'}
		<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6l2.5 2.5" />
		<path d="M20.5 3.5v5h-5" />
	{:else if name === 'shield'}
		<path d="M12 2.5 4.5 5.5v6c0 5 3.2 8.7 7.5 10 4.3-1.3 7.5-5 7.5-10v-6Z" />
	{:else if name === 'shield-halved'}
		<path d="M12 2.5 4.5 5.5v6c0 5 3.2 8.7 7.5 10 4.3-1.3 7.5-5 7.5-10v-6Z" />
		<path d="M12 2.5v19" />
	{:else if name === 'sitemap'}
		<rect x="9.5" y="3" width="5" height="4" rx="0.75" />
		<rect x="3" y="17" width="4.5" height="4" rx="0.75" />
		<rect x="9.75" y="17" width="4.5" height="4" rx="0.75" />
		<rect x="16.5" y="17" width="4.5" height="4" rx="0.75" />
		<path d="M12 7v10" />
		<path d="M5.25 17v-4.5h13.5V17" />
	{:else if name === 'sliders'}
		<path d="M4 6h3" />
		<path d="M11 6h9" />
		<circle cx="9" cy="6" r="2" />
		<path d="M4 12h9" />
		<path d="M17 12h3" />
		<circle cx="15" cy="12" r="2" />
		<path d="M4 18h4" />
		<path d="M12 18h8" />
		<circle cx="10" cy="18" r="2" />
	{:else if name === 'sun'}
		<circle cx="12" cy="12" r="4" />
		<path d="M12 2.5v2" />
		<path d="M12 19.5v2" />
		<path d="m5.3 5.3 1.4 1.4" />
		<path d="m17.3 17.3 1.4 1.4" />
		<path d="M2.5 12h2" />
		<path d="M19.5 12h2" />
		<path d="m5.3 18.7 1.4-1.4" />
		<path d="m17.3 6.7 1.4-1.4" />
	{:else if name === 'table-cells'}
		<rect x="3" y="3.5" width="18" height="17" rx="1.5" />
		<path d="M3 9.2h18" />
		<path d="M3 14.8h18" />
		<path d="M9 3.5v17" />
		<path d="M15 3.5v17" />
	{:else if name === 'trash'}
		<path d="M3.5 6h17" />
		<path d="M8.5 6V4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2" />
		<path d="M6.5 6l1 13.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 6" />
		<path d="M10 10.5v6" />
		<path d="M14 10.5v6" />
	{:else if name === 'triangle-exclamation'}
		<path
			d="M10.3 4.2 2.4 18a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7L13.7 4.2a1.9 1.9 0 0 0-3.4 0Z"
		/>
		<path d="M12 9.5v4.5" />
		<circle cx="12" cy="17.1" r="0.65" fill="currentColor" stroke="none" />
	{:else if name === 'trophy'}
		<path d="M6.5 4h11v5.5a5.5 5.5 0 0 1-11 0V4Z" />
		<path d="M6.5 6H4a1.5 1.5 0 0 0-1.5 1.5V8A3 3 0 0 0 5.5 11H6.5" />
		<path d="M17.5 6H20a1.5 1.5 0 0 1 1.5 1.5V8a3 3 0 0 1-3 3h-1" />
		<path d="M12 15v5" />
		<path d="M8 20h8" />
	{:else if name === 'user'}
		<circle cx="12" cy="8" r="4" />
		<path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
	{:else if name === 'users'}
		<circle cx="9" cy="8" r="3.5" />
		<path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
		<circle cx="16.5" cy="9" r="2.75" />
		<path d="M17.5 14.2a5.5 5.5 0 0 1 4 5.8" />
	{:else if name === 'wifi'}
		<path d="M2.5 9a13.5 13.5 0 0 1 19 0" />
		<path d="M5.8 12.6a9 9 0 0 1 12.4 0" />
		<path d="M9.1 16.2a4.5 4.5 0 0 1 5.8 0" />
		<circle cx="12" cy="19.5" r="0.9" fill="currentColor" stroke="none" />
	{:else if name === 'xmark'}
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	{/if}
</svg>

<style>
	.lattice-icon {
		display: inline-block;
		vertical-align: -0.14em;
		flex-shrink: 0;
	}

	.lattice-icon.spin {
		animation: lattice-icon-spin 1s linear infinite;
	}

	@keyframes lattice-icon-spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lattice-icon.spin {
			animation: none;
		}
	}
</style>
