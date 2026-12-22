<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { Button } from '$lib/components/ui/button';

	let {
		open = $bindable(false),
		title,
		description,
		confirmLabel = 'Delete',
		pending = false,
		onConfirm
	}: {
		open?: boolean;
		title: string;
		description: string;
		confirmLabel?: string;
		pending?: boolean;
		onConfirm: () => void;
	} = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
		<Dialog.Content
			class="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg"
		>
			<Dialog.Title class="text-lg font-semibold">{title}</Dialog.Title>
			<Dialog.Description class="mt-2 text-sm text-muted-foreground">
				{description}
			</Dialog.Description>
			<div class="mt-6 flex justify-end gap-3">
				<Button
					type="button"
					variant="outline"
					class="min-h-11"
					onclick={() => (open = false)}
					disabled={pending}
				>
					Cancel
				</Button>
				<Button
					type="button"
					variant="destructive"
					class="min-h-11"
					onclick={onConfirm}
					disabled={pending}
				>
					{pending ? 'Working...' : confirmLabel}
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
