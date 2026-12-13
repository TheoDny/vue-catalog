<script setup lang="ts">
/** Staff product description: TipTap Simple toolbar minus code block, strike, highlight, link, super/sub, image, search, theme. */
import ToolbarTip from '@/components/staff/ToolbarTip.vue'
import { toolbarKeys } from '@/components/staff/toolbarShortcut'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  RiAlignCenter,
  RiAlignJustify,
  RiAlignLeft,
  RiAlignRight,
  RiArrowDownSLine,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiBold,
  RiDoubleQuotesL,
  RiH1,
  RiH2,
  RiH3,
  RiH4,
  RiHeading,
  RiItalic,
  RiListOrdered,
  RiListUnordered,
  RiUnderline
} from '@remixicon/vue'
import TextAlign from '@tiptap/extension-text-align'
import StarterKit from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { computed, ref, watch } from 'vue'

const html = defineModel<string>({ required: true })
const tick = ref(0)
const kbdClass = 'bg-muted text-muted-foreground pointer-events-none inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans text-[10px] font-medium select-none'

const editor = useEditor({
  content: html.value,
  extensions: [
    StarterKit.configure({
      codeBlock: false,
      heading: { levels: [1, 2, 3, 4, 5, 6] },
      horizontalRule: false,
      link: { openOnClick: false, autolink: false, protocols: ['http', 'https'] },
      strike: false,
    }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
  ],
  editorProps: {
    attributes: {
      class: 'description-html tiptap min-h-32 px-3 py-3 text-xs outline-none',
    },
  },
  onUpdate: ({ editor: instance }) => {
    html.value = instance.getHTML()
  },
  onTransaction: () => {
    tick.value += 1
  },
})

watch([html, editor], ([value, instance]) => {
  if (!instance) return
  if (instance.getHTML() === value) return
  instance.commands.setContent(value || '', { emitUpdate: false })
})

function active(nameOrAttrs: string | Record<string, unknown>, attrs?: Record<string, unknown>): boolean {
  tick.value
  if (typeof nameOrAttrs === 'string') {
    return attrs ? (editor.value?.isActive(nameOrAttrs, attrs) ?? false) : (editor.value?.isActive(nameOrAttrs) ?? false)
  }
  return editor.value?.isActive(nameOrAttrs) ?? false
}

const canUndo = computed(() => {
  tick.value
  return editor.value?.can().undo() ?? false
})
const canRedo = computed(() => {
  tick.value
  return editor.value?.can().redo() ?? false
})
const headingValue = computed(() => {
  tick.value
  const instance = editor.value
  if (!instance) return 'paragraph'
  for (const level of [1, 2, 3, 4] as const) {
    if (instance.isActive('heading', { level })) return String(level)
  }
  return 'paragraph'
})
const listValue = computed(() => {
  tick.value
  const instance = editor.value
  if (!instance) return 'none'
  if (instance.isActive('bulletList')) return 'bulletList'
  if (instance.isActive('orderedList')) return 'orderedList'
  return 'none'
})

const headingIcon = computed(() => {
  if (headingValue.value === '1') return RiH1
  if (headingValue.value === '2') return RiH2
  if (headingValue.value === '3') return RiH3
  if (headingValue.value === '4') return RiH4
  return RiHeading
})
const listIcon = computed(() => {
  if (listValue.value === 'orderedList') return RiListOrdered
  return RiListUnordered
})

function applyHeading(level: 1 | 2 | 3 | 4): void {
  editor.value?.chain().focus().toggleHeading({ level }).run()
}

function applyList(kind: 'bulletList' | 'orderedList' ): void {
  const instance = editor.value
  if (!instance) return
  if (kind === 'bulletList') instance.chain().focus().toggleBulletList().run()
  else if (kind === 'orderedList') instance.chain().focus().toggleOrderedList().run()
}

function setAlign(align: 'left' | 'center' | 'right' | 'justify'): void {
  editor.value?.chain().focus().setTextAlign(align).run()
}
</script>

<template>
  <div class="overflow-hidden rounded-lg border bg-card">
    <TooltipProvider :delay-duration="0">
      <div class="flex flex-nowrap items-center gap-0.5 overflow-x-auto border-b bg-page px-1.5 py-1">
        <ToolbarTip label="Undo" :keys="toolbarKeys('Mod', 'Z')">
          <Button type="button" size="icon-xs" variant="ghost" aria-label="Undo" data-toolbar="undo" :disabled="!canUndo" @click="editor?.chain().focus().undo().run()">
            <RiArrowGoBackLine class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Redo" :keys="toolbarKeys('Mod', 'Shift', 'Z')">
          <Button type="button" size="icon-xs" variant="ghost" aria-label="Redo" data-toolbar="redo" :disabled="!canRedo" @click="editor?.chain().focus().redo().run()">
            <RiArrowGoForwardLine class="size-3.5" />
          </Button>
        </ToolbarTip>
        <span class="mx-1 h-5 w-px bg-border" />
        <DropdownMenu>
          <ToolbarTip label="Heading">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                size="xs"
                :variant="headingValue !== 'paragraph' ? 'outline' : 'ghost'"
                class="gap-0 px-1"
                aria-label="Format text as heading"
                data-toolbar="heading"
              >
                <component :is="headingIcon" class="size-3.5" />
                <RiArrowDownSLine class="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
          </ToolbarTip>
          <DropdownMenuContent>
            <DropdownMenuItem
              data-toolbar="heading-1"
              :data-selected="headingValue === '1'"
              :class="headingValue === '1' ? 'bg-accent font-medium' : undefined"
              @select="applyHeading(1)"
            >
              <RiH1 />
              Heading 1
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Alt', '1')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              data-toolbar="heading-2"
              :data-selected="headingValue === '2'"
              :class="headingValue === '2' ? 'bg-accent font-medium' : undefined"
              @select="applyHeading(2)"
            >
              <RiH2 />
              Heading 2
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Alt', '2')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              data-toolbar="heading-3"
              :data-selected="headingValue === '3'"
              :class="headingValue === '3' ? 'bg-accent font-medium' : undefined"
              @select="applyHeading(3)"
            >
              <RiH3 />
              Heading 3
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Alt', '3')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              data-toolbar="heading-4"
              :data-selected="headingValue === '4'"
              :class="headingValue === '4' ? 'bg-accent font-medium' : undefined"
              @select="applyHeading(4)"
            >
              <RiH4 />
              Heading 4
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Alt', '4')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <ToolbarTip label="List">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                size="xs"
                :variant="listValue !== 'none' ? 'outline' : 'ghost'"
                class="gap-0 px-1"
                aria-label="List options"
                data-toolbar="list"
              >
                <component :is="listIcon" class="size-3.5" />
                <RiArrowDownSLine class="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
          </ToolbarTip>
          <DropdownMenuContent>
            <DropdownMenuItem
              data-toolbar="list-bullet"
              :data-selected="listValue === 'bulletList'"
              :class="listValue === 'bulletList' ? 'bg-accent font-medium' : undefined"
              @select="applyList('bulletList')"
            >
              <RiListUnordered />
              Bullet List
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Shift', '8')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              data-toolbar="list-ordered"
              :data-selected="listValue === 'orderedList'"
              :class="listValue === 'orderedList' ? 'bg-accent font-medium' : undefined"
              @select="applyList('orderedList')"
            >
              <RiListOrdered />
              Ordered List
              <span class="ml-auto flex items-center gap-0.5">
                <kbd v-for="key in toolbarKeys('Mod', 'Shift', '7')" :key="key" data-slot="kbd" :class="kbdClass">{{ key }}</kbd>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ToolbarTip label="Blockquote" :keys="toolbarKeys('Mod', 'Shift', 'B')">
          <Button
            type="button"
            size="icon-xs"
            :variant="active('blockquote') ? 'outline' : 'ghost'"
            aria-label="Blockquote"
            data-toolbar="blockquote"
            @click="editor?.chain().focus().toggleBlockquote().run()"
          >
            <RiDoubleQuotesL class="size-3.5" />
          </Button>
        </ToolbarTip>
        <span class="mx-1 h-5 w-px bg-border" />
        <ToolbarTip label="Bold" :keys="toolbarKeys('Mod', 'B')">
          <Button type="button" size="icon-xs" :variant="active('bold') ? 'outline' : 'ghost'" aria-label="Bold" data-toolbar="bold" @click="editor?.chain().focus().toggleBold().run()">
            <RiBold class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Italic" :keys="toolbarKeys('Mod', 'I')">
          <Button type="button" size="icon-xs" :variant="active('italic') ? 'outline' : 'ghost'" aria-label="Italic" data-toolbar="italic" @click="editor?.chain().focus().toggleItalic().run()">
            <RiItalic class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Underline" :keys="toolbarKeys('Mod', 'U')">
          <Button type="button" size="icon-xs" :variant="active('underline') ? 'outline' : 'ghost'" aria-label="Underline" data-toolbar="underline" @click="editor?.chain().focus().toggleUnderline().run()">
            <RiUnderline class="size-3.5" />
          </Button>
        </ToolbarTip>
        <span class="mx-1 h-5 w-px bg-border" />
        <ToolbarTip label="Align left" :keys="toolbarKeys('Mod', 'Shift', 'L')">
          <Button type="button" size="icon-xs" :variant="active({ textAlign: 'left' }) ? 'outline' : 'ghost'" aria-label="Align left" data-toolbar="align-left" @click="setAlign('left')">
            <RiAlignLeft class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Align center" :keys="toolbarKeys('Mod', 'Shift', 'E')">
          <Button type="button" size="icon-xs" :variant="active({ textAlign: 'center' }) ? 'outline' : 'ghost'" aria-label="Align center" data-toolbar="align-center" @click="setAlign('center')">
            <RiAlignCenter class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Align right" :keys="toolbarKeys('Mod', 'Shift', 'R')">
          <Button type="button" size="icon-xs" :variant="active({ textAlign: 'right' }) ? 'outline' : 'ghost'" aria-label="Align right" data-toolbar="align-right" @click="setAlign('right')">
            <RiAlignRight class="size-3.5" />
          </Button>
        </ToolbarTip>
        <ToolbarTip label="Align justify" :keys="toolbarKeys('Mod', 'Shift', 'J')">
          <Button type="button" size="icon-xs" :variant="active({ textAlign: 'justify' }) ? 'outline' : 'ghost'" aria-label="Align justify" data-toolbar="align-justify" @click="setAlign('justify')">
            <RiAlignJustify class="size-3.5" />
          </Button>
        </ToolbarTip>
      </div>
    </TooltipProvider>
    <EditorContent :editor="editor" />
  </div>
</template>
