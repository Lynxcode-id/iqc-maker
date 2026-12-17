/// <reference types="node" />

import type { Canvas } from '@napi-rs/canvas'

export type ImageSource = Buffer | string
export type ThemeMode = 'light' | 'dark'
export type ThemeCategory = 'whatsapp' | 'colors' | 'colors-dark' | 'dark' | 'earth' | 'custom'
export type OutputFormat = 'png' | 'jpg' | 'jpeg' | 'webp' | 'avif'
export type MenuStyle = 'native' | 'glass'
export type StatusBarStyle = 'classic' | 'notch'
export type LocaleCode = 'id' | 'en' | 'ms' | 'jv' | 'su' | 'es' | 'pt' | 'ar' | 'ja'

export type BuiltinThemeName =
    | 'whatsapp' | 'whatsapp-light'
    | 'blue' | 'pink' | 'red' | 'orange' | 'yellow' | 'lime' | 'green' | 'mint' | 'teal' | 'cyan' | 'navy' | 'indigo'
    | 'purple' | 'lavender' | 'magenta' | 'peach' | 'brown' | 'gray' | 'white' | 'gold' | 'silver' | 'rosegold'
    | 'dark-blue' | 'dark-pink' | 'dark-red' | 'dark-orange' | 'dark-yellow' | 'dark-lime' | 'dark-green' | 'dark-mint'
    | 'dark-teal' | 'dark-cyan' | 'dark-navy' | 'dark-indigo' | 'dark-purple' | 'dark-lavender' | 'dark-magenta'
    | 'dark-peach' | 'dark-brown' | 'dark-gold' | 'dark-rosegold'
    | 'black' | 'dark' | 'amoled' | 'graphite' | 'onyx'
    | 'ocean' | 'sky' | 'sunrise' | 'sunset' | 'beach' | 'coral' | 'lagoon' | 'glacier' | 'arctic' | 'forest' | 'jungle'
    | 'moss' | 'matcha' | 'meadow' | 'spring' | 'sakura' | 'lavenderfield' | 'sunflower' | 'autumn' | 'desert' | 'savanna'
    | 'canyon' | 'earth' | 'clay' | 'stone' | 'mocha' | 'cherry' | 'grape' | 'lemon' | 'rainbow'
    | 'aurora' | 'galaxy' | 'midnight' | 'twilight' | 'volcano' | 'deepsea' | 'nightforest' | 'storm' | 'eclipse' | 'nebula'

export type ThemeName = BuiltinThemeName | (string & {})

export interface Theme {
    name: string
    label: string
    mode: ThemeMode
    style: MenuStyle
    category: ThemeCategory | string
    background: {
        image: ImageSource | null
        gradient: string[]
        blobs: string[]
        solid?: string
        dim?: number | string
        chat?: {
            header?: string
            avatar?: string
            accent?: string
            incoming?: string
            outgoing?: string
            blur?: number
            overlay?: string
        } | null
    }
    statusBar: {
        style: StatusBarStyle
        text: string
        inactive: string
        battery: {
            body: string
            border: string
            cap: string
            fill: string
            low: string
            charging: string
            bolt: string
            boltStroke: string
        }
    }
    pill: { bg: string; underlay: string | null; shadow: string; plusBg: string; plusIcon: string; border: string | null }
    bubble: { bg: string; text: string; time: string; shadow: string; mediaTimeBg: string; mediaTimeText: string; tail: boolean; outBg?: string; outText?: string; outTime?: string; tick?: string; tickRead?: string }
    reply: { bg: string; bar: string; name: string; text: string; outBg?: string; outBar?: string; outName?: string; outText?: string }
    menu: {
        shadow: string
        overlay: string
        tintTop: string
        tintBottom: string
        sheen: string
        glow: string
        spec: string
        rimTop: string
        rimBottom: string
        text: string
        icon: string
        danger: string
        divider: string
        card: string
        cardBorder: string | null
        separator: string
    }
}

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? (T[K] extends any[] ? T[K] : DeepPartial<T[K]>) : T[K] }

export interface ThemeDefinition {
    name?: string
    label?: string
    mode?: ThemeMode
    style?: MenuStyle
    statusBarStyle?: StatusBarStyle
    category?: string
    background: string[]
    blobs?: string[]
    accent?: string
    underlay?: string
    highlight?: string
    surface?: string
    danger?: string
    chat?: NonNullable<Theme['background']['chat']>
    overrides?: DeepPartial<Theme>
}

export type ThemeInput = ThemeName | ThemeDefinition | DeepPartial<Theme>

export interface MenuLabels {
    reply: string
    forward: string
    copy: string
    star: string
    delete: string
    more: string
}

export interface ReplyInput {
    name?: string
    text?: string
    color?: string
}

export interface AssetOptions {
    cacheDir?: string
    fonts?: { regular?: ImageSource; semibold?: ImageSource; bold?: ImageSource }
    emoji?: string | Buffer | Record<string, string> | false
    offline?: boolean
    timeout?: number
    logger?: ((message: string) => void) | false | null
}

export interface RenderOptions extends AssetOptions {
    text?: string
    image?: ImageSource | null
    from?: 'other' | 'me'
    bubbleMode?: 1 | 2 | 3 | 'plain' | 'pointed' | 'avatar'
    name?: string
    avatar?: Buffer | string
    nameColor?: string
    avatarColor?: string
    ticks?: 'read' | 'delivered' | 'sent' | false
    androidEmoji?: boolean | string
    reply?: ReplyInput | null
    theme?: ThemeInput
    colors?: DeepPartial<Theme>
    background?: ImageSource | DeepPartial<Theme['background']>
    time?: string
    bubbleTime?: string
    timeZone?: string
    network?: '4G' | '5G' | 'LTE' | '3G' | 'E' | 'wifi' | '' | (string & {})
    signal?: 0 | 1 | 2 | 3 | 4
    battery?: number
    charging?: boolean
    carrier?: string
    wifi?: boolean
    batteryPercent?: boolean
    style?: MenuStyle
    statusBarStyle?: StatusBarStyle
    reactions?: string[]
    locale?: LocaleCode | (string & {})
    labels?: Partial<MenuLabels>
    statusBar?: boolean
    reactionBar?: boolean
    menu?: boolean
    format?: OutputFormat
    quality?: number
    scale?: number
    output?: 'buffer' | 'canvas'
}

export interface PreloadResult {
    fonts: { regular: boolean; semibold: boolean; bold: boolean; fallback: boolean }
    emoji: number
    cacheDir: string
}

export interface ThemeInfo {
    name: string
    label: string
    mode: ThemeMode
    category: string
}

export declare class IQC {
    constructor(options?: RenderOptions)
    options: RenderOptions
    readonly version: string
    preload(options?: AssetOptions): Promise<PreloadResult>
    render(input: string | (RenderOptions & { output: 'canvas' })): Promise<Canvas>
    render(input: string | RenderOptions): Promise<Buffer>
}

export declare function render(input: RenderOptions & { output: 'canvas' }): Promise<Canvas>
export declare function render(input: string | RenderOptions): Promise<Buffer>
export declare function preload(options?: AssetOptions): Promise<PreloadResult>
export declare function configure(options: RenderOptions): IQC
export declare function getTheme(theme?: ThemeInput, overrides?: DeepPartial<Theme>): Theme
export declare function createTheme(base: ThemeInput, overrides?: DeepPartial<Theme>): Theme
export declare function buildTheme(definition: ThemeDefinition): Theme
export declare function registerTheme(name: string, theme: ThemeDefinition | (DeepPartial<Theme> & { extends?: ThemeName })): Theme
export declare function listThemes(filter?: ThemeCategory | ThemeMode): ThemeInfo[]
export declare function resolveTheme(name: string): string | null
export declare function clearCache(cacheDir?: string): Promise<void>

export declare const locales: Readonly<Record<LocaleCode, MenuLabels>>
export declare const defaultReactions: readonly string[]
export declare const layout: Readonly<{ W: number; H: number; [key: string]: unknown }>
export declare const version: string

declare const iqc: {
    IQC: typeof IQC
    render: typeof render
    preload: typeof preload
    configure: typeof configure
    getTheme: typeof getTheme
    createTheme: typeof createTheme
    buildTheme: typeof buildTheme
    registerTheme: typeof registerTheme
    listThemes: typeof listThemes
    resolveTheme: typeof resolveTheme
    clearCache: typeof clearCache
    locales: typeof locales
    defaultReactions: typeof defaultReactions
    layout: typeof layout
    version: string
}

export default iqc
