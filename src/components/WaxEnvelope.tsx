/* eslint-disable */
// Wax Envelope — Originkit

/**
 * WaxEnvelope — a sealed envelope standing on a table. Tap it and the flap
 * bends up with the wax seal riding on it, the folded letter slides out,
 * the envelope steps back and the letter comes forward and unfolds.
 *
 * The letter is a printed card whose every line is editable: heading,
 * names in script, date, time, place, address, note and reply line, plus
 * words on the outside of the fold and letters pressed into the seal.
 * Four Font rows (heading, names, text, seal) each act on every field.
 * Beyond the tap:
 *   - Hover tilts the scene toward the pointer, the key light follows it so
 *     sheen glides over the wax and paper, and the flap peeks up.
 *   - Drag up on the envelope pulls it open by hand (drag down closes); let
 *     go and it finishes the way you were heading.
 *   - Drag sideways on the open letter to turn it in your hand; it springs
 *     back when released.
 *   - A closed envelope gives an occasional flap twitch to invite a tap, and
 *     the open letter floats gently.
 *
 * An empty field leaves its line out; an empty Seal field presses
 * the ornament instead. The canvas is transparent so the Background is CSS. Frames are paced (60 fps moving,
 * 30 fps floating, none at rest), paused off screen, and resolution steps
 * down on slow devices; software GL gets a light tier.
 */

import { useEffect, useLayoutEffect, useRef } from "react"
import type { CSSProperties } from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

// ─────────────────────────────────────────────────────────────── types

type LookId = "navy" | "blush" | "kraft" | "emerald" | "ivory" | "custom"
type Pattern = "auto" | "sprigs" | "dots" | "stripes" | "plain"
type Ornament = "sprig" | "heart" | "rings" | "star" | "none"

interface Palette {
    envelope: string
    envelopeShade: string
    linerBg: string
    linerInk: string
    paper: string
    ink: string
    accent: string
    script: string
    muted: string
    outsideInk: string
    seal: string
}

export interface WaxEnvelopeColors extends Palette {}

/** Every line printed on the letter. A field may hold several lines. */
export interface WaxEnvelopeLetter {
    heading: string
    subheading: string
    names: string
    date: string
    time: string
    venue: string
    address: string
    note: string
    reply: string
    outside: string
    seal: string
}

export interface FontValue {
    fontFamily?: string
    fontWeight?: number | string
    fontStyle?: string
    fontSize?: number | string
    letterSpacing?: number | string
    lineHeight?: number | string
    textAlign?: string
    variant?: string
}

export interface WaxEnvelopeEnvelope {
    pattern: Pattern
    ornament: Ornament
    border: boolean
    seal: boolean
    sealSize: number
}

export interface WaxEnvelopePlacement {
    x: number
    y: number
    angle: number
    tilt: number
}

export interface WaxEnvelopeOpening {
    openOn: "tap" | "auto"
    delay: number
    loop: boolean
    hold: number
    nudge: boolean
}

export interface WaxEnvelopePointer {
    follow: number
    peek: boolean
    drag: boolean
    float: number
}

export interface WaxEnvelopeAdvanced {
    lean: number
    pitch: number
    lightFrom: number
    lightHeight: number
    lightFollow: number
    shadow: number
    softness: number
    exposure: number
    grain: number
}

export interface WaxEnvelopeProps {
    /** The words printed on the letter. */
    letter?: Partial<WaxEnvelopeLetter>
    background?: string
    /** Face of the heading. */
    headingFont?: FontValue
    /** Face of the names, the note and the words outside the fold. */
    namesFont?: FontValue
    /** Face of the date, time, place, address and small print. */
    textFont?: FontValue
    /** Face of the letters pressed into the wax seal. */
    sealFont?: FontValue
    look?: LookId
    colors?: Partial<WaxEnvelopeColors>
    envelope?: Partial<WaxEnvelopeEnvelope>
    /** Size of the whole scene in its frame, %. */
    scale?: number
    placement?: Partial<WaxEnvelopePlacement>
    opening?: Partial<WaxEnvelopeOpening>
    pointer?: Partial<WaxEnvelopePointer>
    /** Pace of the opening timeline, 0–10 (5 = default). */
    speed?: number
    advanced?: Partial<WaxEnvelopeAdvanced>
    style?: CSSProperties
}

// ─────────────────────────────────────────────────────────────── defaults

const LOOKS: Record<Exclude<LookId, "custom">, Palette & { pattern: Exclude<Pattern, "auto"> }> = {
    navy: { envelope: "#24324f", envelopeShade: "#18223a", linerBg: "#17223a", linerInk: "#cda85e", paper: "#f8f2e6", ink: "#1e2a44", accent: "#cda85e", script: "#1e2a44", muted: "#8c8c8c", outsideInk: "#1e2a44", seal: "#8b1d24", pattern: "sprigs" },
    blush: { envelope: "#e7b7b1", envelopeShade: "#c9938d", linerBg: "#f7ebe6", linerInk: "#c47f78", paper: "#fffaf6", ink: "#5b3a3a", accent: "#c29a58", script: "#8e4b57", muted: "#a8928f", outsideInk: "#8e4b57", seal: "#b8924f", pattern: "sprigs" },
    kraft: { envelope: "#b88a5c", envelopeShade: "#93683f", linerBg: "#efe3cf", linerInk: "#8a5a35", paper: "#f4ebdd", ink: "#3b2a1e", accent: "#8a5a35", script: "#3b2a1e", muted: "#9a8a78", outsideInk: "#3b2a1e", seal: "#6b2a1e", pattern: "dots" },
    emerald: { envelope: "#1f5a47", envelopeShade: "#143c30", linerBg: "#f3ead7", linerInk: "#1f5a47", paper: "#fbf7ee", ink: "#1b3a30", accent: "#b8913e", script: "#1b3a30", muted: "#8b9690", outsideInk: "#1f5a47", seal: "#c9a44c", pattern: "stripes" },
    ivory: { envelope: "#f2ede3", envelopeShade: "#d6cdbd", linerBg: "#22304c", linerInk: "#d6b26a", paper: "#ffffff", ink: "#222222", accent: "#b89a5b", script: "#222222", muted: "#9a9a9a", outsideInk: "#222222", seal: "#1e2a44", pattern: "sprigs" },
}

const DEFAULT_COLORS: WaxEnvelopeColors = {
    envelope: "#24324f",
    envelopeShade: "#18223a",
    linerBg: "#17223a",
    linerInk: "#cda85e",
    paper: "#f8f2e6",
    ink: "#1e2a44",
    accent: "#cda85e",
    script: "#1e2a44",
    muted: "#8c8c8c",
    outsideInk: "#1e2a44",
    seal: "#8b1d24",
}

const DEFAULT_LETTER: WaxEnvelopeLetter = {
    heading: "You're invited",
    subheading: "TO THE WEDDING OF",
    names: "Lina & Omar",
    date: "Saturday · 14 November 2026",
    time: "six o'clock in the evening",
    venue: "THE GLASSHOUSE",
    address: "Rua das Flores 12 · Lisbon",
    note: "Dinner & dancing to follow",
    reply: "Kindly reply by 1 November",
    outside: "For you",
    seal: "L&O",
}

// Font sizes are px on the open letter at the 1200×800 reference frame. The
// letter is drawn on a 1120×1600 texture that shows about 600 px tall there,
// so one reference px is LETTER_PX texture px. Defaults reproduce the card:
// heading 118, names 150, date 46 texture px.
const LETTER_PX = 2.68
const DEFAULT_HEADING_FONT: FontValue = { fontFamily: "Playfair Display", fontWeight: 500, fontStyle: "italic", fontSize: 44, letterSpacing: 0, lineHeight: 1.1, textAlign: "center" }
const DEFAULT_NAMES_FONT: FontValue = { fontFamily: "Caveat", fontWeight: 700, fontStyle: "normal", fontSize: 56, letterSpacing: 0, lineHeight: 1, textAlign: "center" }
// The seal: Size 42 is the original monogram (three letters, 92 px on the
// 256 px seal texture). Shorter or longer text is resized to fit as the
// original did, and Size scales that fit.
const DEFAULT_SEAL_FONT: FontValue = { fontFamily: "Playfair Display", fontWeight: 700, fontStyle: "italic", fontSize: 42, letterSpacing: 0, lineHeight: 1, textAlign: "center" }
const DEFAULT_TEXT_FONT: FontValue = { fontFamily: "Inter", fontWeight: 500, fontStyle: "normal", fontSize: 17, letterSpacing: 0, lineHeight: 1.4, textAlign: "center" }

const DEFAULT_ENVELOPE: WaxEnvelopeEnvelope = {
    pattern: "auto",
    ornament: "sprig",
    border: true,
    seal: true,
    sealSize: 100,
}

const DEFAULT_PLACEMENT: WaxEnvelopePlacement = { x: 0, y: 0, angle: 0, tilt: 0 }

const DEFAULT_OPENING: WaxEnvelopeOpening = {
    openOn: "tap",
    delay: 1.2,
    loop: false,
    hold: 4,
    nudge: true,
}

const DEFAULT_POINTER: WaxEnvelopePointer = {
    follow: 5,
    peek: true,
    drag: true,
    float: 3,
}

const DEFAULT_ADVANCED: WaxEnvelopeAdvanced = {
    lean: 6,
    pitch: 11,
    lightFrom: 30,
    lightHeight: 55,
    lightFollow: 10,
    shadow: 0.2,
    softness: 5,
    exposure: 1,
    grain: 3,
}

const DEFAULT_BACKGROUND = "#eee7dc"

// Reference frame (Framer intrinsic size).
const REF_W = 1200
const REF_H = 800

// ─────────────────────────────────────────────────────────────── timeline
// Seconds at Speed 5. Closing plays the same curve 1.7× faster.
const TOTAL = 3.7
const CLOSE_RATE = 1.7

// Flap: 0.648 long (texture 415 px), hinge folds over the envelope's
// thickness with radius 0.0115; 40 rows of 6 integration steps.
const FLAP_LEN = 0.648
const FLAP_HINGE_R = 0.0115
const FLAP_ROWS = 40
const FLAP_COLS = 20
const FLAP_STEP = FLAP_LEN / (FLAP_ROWS * 6)
// The seal sits 31.05 rows down the flap (0.503 from the hinge).
const SEAL_ROW = 31.049382716049383

// Letter: 1.4 × 2.0 sheet folded in half, crease radius 0.004.
const LETTER_ROWS = 64
const LETTER_COLS = 16

// Pixel budget for the drawing buffer.
const MAX_PIXELS = 4.2e6

// ─────────────────────────────────────────────────────────────── helpers

const PI = Math.PI
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1)
const easeIO = (t: number) => {
    t = clamp(t, 0, 1)
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function rng(seed: number) {
    let s = seed | 0
    return () => {
        s = (s + 0x6d2b79f5) | 0
        let t = Math.imul(s ^ (s >>> 15), 1 | s)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function hexRgb(h: string): [number, number, number] {
    const s = String(h || "").trim()
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s)
    if (m) {
        let x = m[1]
        if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2]
        const n = parseInt(x, 16)
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    }
    const r = /rgba?\(([^)]+)\)/i.exec(s)
    if (r) {
        const p = r[1].split(",").map((v) => parseFloat(v))
        return [p[0] || 0, p[1] || 0, p[2] || 0]
    }
    return [0, 0, 0]
}
const toHex = (c: [number, number, number]) =>
    "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")
const mixHex = (a: string, b: string, t: number) => {
    const x = hexRgb(a)
    const y = hexRgb(b)
    return toHex([lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)])
}
const rgba = (h: string, a: number) => {
    const [r, g, b] = hexRgb(h)
    return `rgba(${r},${g},${b},${a})`
}

// ─────────────────────────────────────────────────────────────── fonts

/**
 * A Font field in letter-texture px. Framer sends numbers or CSS strings:
 * px are reference-frame px (× LETTER_PX); em, % and a bare line height are
 * relative to the size.
 */
function fontLen(v: unknown, size: number, fallback: number, bareIsEm: boolean): number {
    if (typeof v === "number" && isFinite(v)) return bareIsEm ? v * size : v * LETTER_PX
    if (typeof v !== "string" || !v.trim()) return fallback
    const n = parseFloat(v)
    if (!isFinite(n)) return fallback
    if (/r?em\s*$/i.test(v)) return n * size
    if (/%\s*$/.test(v)) return (n / 100) * size
    if (/px\s*$/i.test(v)) return n * LETTER_PX
    return bareIsEm ? n * size : n * LETTER_PX
}
const VARIANT_WEIGHTS: Record<string, number> = {
    thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400,
    medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900,
}
const familyOf = (f: FontValue, d: FontValue) => (typeof f.fontFamily === "string" && f.fontFamily.trim()) || (d.fontFamily as string)
function weightOf(f: FontValue, d: FontValue): number {
    const w = Number(f.fontWeight)
    if (isFinite(w) && w > 0) return clamp(Math.round(w), 100, 900)
    const v = typeof f.variant === "string" ? f.variant.toLowerCase().replace(/[\s-]|italic/g, "") : ""
    return VARIANT_WEIGHTS[v] ?? (Number(d.fontWeight) || 400)
}
const italicOf = (f: FontValue) => f.fontStyle === "italic" || (typeof f.variant === "string" && /italic/i.test(f.variant))
const sizeOf = (f: FontValue, d: FontValue) => clamp(fontLen(f.fontSize, 1, (d.fontSize as number) * LETTER_PX, false), 4, 600)

/** One resolved face for a role: what the panel asked for, in texture px. */
interface Face {
    family: string
    fallback: string
    weight: number
    italic: boolean
    size: number
    spacing: number // letter spacing at `size`, texture px
    lineHeight: number // multiple of the size
    align: "left" | "center" | "right"
}
function resolveFace(f: FontValue | undefined, d: FontValue, fallback: string): Face {
    const v = { ...d, ...f }
    const size = sizeOf(v, d)
    const lh = fontLen(v.lineHeight, size, size * (Number(d.lineHeight) || 1.2), true) / size
    const al = v.textAlign === "left" || v.textAlign === "right" ? v.textAlign : "center"
    return {
        family: familyOf(v, d),
        fallback,
        weight: weightOf(v, d),
        italic: italicOf(v),
        size,
        spacing: fontLen(v.letterSpacing, size, 0, false),
        lineHeight: clamp(lh, 0.5, 4),
        align: al,
    }
}
function faceCss(f: Face, px: number, weight = f.weight, italic = f.italic): string {
    const fam = /[,"']/.test(f.family) ? f.family : `"${f.family}"`
    return `${italic ? "italic" : "normal"} ${clamp(weight, 100, 900)} ${Math.max(1, Math.round(px * 10) / 10)}px ${fam}, ${f.fallback}`
}

const requestedFonts = new Set<string>()
/**
 * Framer loads a font picked in its panel itself; a Next.js page does not. Ask
 * Google Fonts for the exact weight and italic axis, wait for the stylesheet,
 * then load the face (loading first resolves empty and never retries).
 */
function ensureFont(doc: Document, f: Face, weight: number, italic: boolean, onReady: () => void): void {
    const fam = f.family
    const fonts = doc.fonts
    if (!fonts || /[,"']/.test(fam) || /^(serif|sans-serif|monospace|system-ui|cursive|fantasy)$/i.test(fam)) return
    const css = faceCss(f, 40, weight, italic)
    const load = () => fonts.load(css).then(onReady, onReady)
    const key = `${fam}|${weight}|${italic}`
    let registered = false
    fonts.forEach((face) => {
        if (face.family.replace(/^["']|["']$/g, "") !== fam || (face.style === "italic") !== italic) return
        const [lo, hi = lo] = String(face.weight).split(/\s+/).map(Number)
        if (weight >= lo && weight <= hi) registered = true
    })
    if (registered || requestedFonts.has(key)) {
        if (!fonts.check(css)) load()
        return
    }
    requestedFonts.add(key)
    const link = doc.createElement("link")
    link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:ital,wght@${italic ? 1 : 0},${weight}&display=swap`
    link.onload = load
    link.onerror = onReady // not a Google font, or offline: the fallback stack stands
    doc.head.appendChild(link)
}

/**
 * Draws one field: each non-empty line stacked about baseline `y`, spaced by
 * the face's line height. Wide lines are squeezed to `maxW` as a printer
 * would set them. Letter spacing trails the last glyph, so centred and
 * right-aligned lines shift to stay visually true.
 */
function drawField(
    x: CanvasRenderingContext2D,
    text: string,
    y: number,
    f: Face,
    px: number,
    color: string,
    spacing: number,
    weight = f.weight,
    italic = f.italic,
    cx = 560,
    maxW = 900
) {
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    if (!lines.length) return
    const lh = px * f.lineHeight
    const ax = f.align === "left" ? cx - maxW / 2 : f.align === "right" ? cx + maxW / 2 : cx
    const ls = x as unknown as { letterSpacing?: string }
    const hasLS = typeof ls.letterSpacing === "string"
    x.font = faceCss(f, px, weight, italic)
    x.fillStyle = color
    x.textBaseline = "alphabetic"
    if (hasLS) ls.letterSpacing = `${spacing}px`
    lines.forEach((line, i) => {
        const by = y + (i - (lines.length - 1) / 2) * lh
        // Measured width including spacing (manual when the canvas lacks it).
        const glyphs = Array.from(line)
        const w = hasLS ? x.measureText(line).width : x.measureText(line).width + spacing * glyphs.length
        const ink = w - spacing // the trailing gap is not ink
        const sx = ink > maxW ? maxW / ink : 1
        const left = f.align === "left" ? ax : f.align === "right" ? ax - ink * sx : ax - (ink * sx) / 2
        x.save()
        x.translate(left, by)
        x.scale(sx, 1)
        x.textAlign = "left"
        if (hasLS || !spacing) x.fillText(line, 0, 0)
        else {
            let pen = 0
            for (const g of glyphs) {
                x.fillText(g, pen, 0)
                pen += x.measureText(g).width + spacing
            }
        }
        x.restore()
    })
    if (hasLS) ls.letterSpacing = "0px"
}

// Shared grain tile (overlay noise), built once on the client.
let grainTile: HTMLCanvasElement | null = null
function getGrainTile() {
    if (grainTile) return grainTile
    const c = document.createElement("canvas")
    c.width = c.height = 256
    const x = c.getContext("2d")!
    const d = x.createImageData(256, 256)
    const r = rng(7)
    for (let i = 0; i < d.data.length; i += 4) {
        const v = 128 + (r() - 0.5) * 80
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v
        d.data[i + 3] = 255
    }
    x.putImageData(d, 0, 0)
    grainTile = c
    return c
}

function grain(x: CanvasRenderingContext2D, w: number, h: number, a = 0.08) {
    x.save()
    x.globalAlpha = a
    x.globalCompositeOperation = "overlay"
    x.fillStyle = x.createPattern(getGrainTile(), "repeat")!
    x.fillRect(0, 0, w, h)
    x.restore()
}

/** A leafy sprig: a curved stem with four leaf pairs and a tip leaf. */
function sprig(x: CanvasRenderingContext2D, cx: number, cy: number, len: number, rot: number, col: string) {
    x.save()
    x.translate(cx, cy)
    x.rotate(rot)
    x.strokeStyle = col
    x.fillStyle = col
    x.lineWidth = Math.max(1.5, 0.03 * len)
    x.lineCap = "round"
    x.beginPath()
    x.moveTo(-len / 2, 0)
    x.quadraticCurveTo(0, -(0.1 * len), len / 2, 0)
    x.stroke()
    for (let k = 0; k < 4; k++) {
        const a = -0.36 + 0.22 * k
        const px = a * len
        const py = -(0.05 * len) * (1 - 4 * a * a)
        for (const s of [-1, 1]) {
            x.save()
            x.translate(px, py)
            x.rotate(0.75 * s - 0.3)
            x.beginPath()
            x.ellipse(0.085 * len, 0, 0.09 * len, 0.032 * len, 0, 0, 2 * PI)
            x.fill()
            x.restore()
        }
    }
    x.beginPath()
    x.ellipse(len / 2 + 0.05 * len, 0, 0.07 * len, 0.028 * len, 0, 0, 2 * PI)
    x.fill()
    x.restore()
}

/** Ornament drawn as on the letter head (centre 560,210 at scale 1). */
function ornament(x: CanvasRenderingContext2D, kind: Ornament, cx: number, cy: number, s: number, col: string) {
    if (kind === "none") return
    x.save()
    x.translate(cx, cy)
    x.scale(s, s)
    x.translate(-560, -210)
    if (kind === "sprig") sprig(x, 560, 210, 250, 0, col)
    else if (kind === "heart") {
        x.translate(560, 222.5)
        x.fillStyle = col
        x.beginPath()
        x.moveTo(0, 28)
        x.bezierCurveTo(-76, -20, -36, -76, 0, -36)
        x.bezierCurveTo(36, -76, 76, -20, 0, 28)
        x.fill()
    } else if (kind === "rings") {
        x.strokeStyle = col
        x.lineWidth = 6
        x.beginPath()
        x.arc(539.375, 210, 37.5, 0, 2 * PI)
        x.stroke()
        x.beginPath()
        x.arc(580.625, 210, 37.5, 0, 2 * PI)
        x.stroke()
    } else if (kind === "star") {
        x.translate(560, 210)
        x.fillStyle = col
        x.beginPath()
        for (let k = 0; k < 8; k++) {
            const a = (k * PI) / 4 - PI / 2
            const r = k % 2 ? 0.28 * 50 : 50
            x.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        }
        x.closePath()
        x.fill()
    }
    x.restore()
}

/** Liner paper: ground colour + pattern + grain. */
function liner(x: CanvasRenderingContext2D, w: number, h: number, pal: Palette, pattern: Exclude<Pattern, "auto">, seed: number) {
    x.fillStyle = pal.linerBg
    x.fillRect(0, 0, w, h)
    const ink = rgba(pal.linerInk, 0.9)
    const r = rng(seed)
    if (pattern === "sprigs") {
        const cell = Math.max(w, h) / 8
        for (let j = -1; j < h / cell + 1; j++)
            for (let i = -1; i < w / cell + 1; i++)
                sprig(x, (i + (j % 2 ? 0.5 : 0)) * cell + (r() - 0.5) * cell * 0.3, j * cell + (r() - 0.5) * cell * 0.3, 0.46 * cell, r() * PI * 2, ink)
    } else if (pattern === "dots") {
        const cell = Math.max(w, h) / 22
        x.fillStyle = ink
        for (let j = 0; j < h / cell + 1; j++)
            for (let i = 0; i < w / cell + 1; i++) {
                x.beginPath()
                x.arc((i + (j % 2 ? 0.5 : 0)) * cell, j * cell, 0.14 * cell, 0, 2 * PI)
                x.fill()
            }
    } else if (pattern === "stripes") {
        const cell = Math.max(w, h) / 16
        x.fillStyle = rgba(pal.linerInk, 0.75)
        x.save()
        x.translate(w / 2, h / 2)
        x.rotate(-PI / 4)
        for (let k = -30; k < 30; k++) x.fillRect(k * cell, -(2 * w), 0.42 * cell, 4 * w)
        x.restore()
    }
    grain(x, w, h, 0.07)
}

interface CanvasTex {
    c: HTMLCanvasElement
    x: CanvasRenderingContext2D
    t: THREE.CanvasTexture
}
function canvasTex(w: number, h: number, srgb = true): CanvasTex {
    const c = document.createElement("canvas")
    c.width = w
    c.height = h
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return { c, x: c.getContext("2d")!, t }
}

function gridGeo(cols: number, rows: number) {
    const g = new THREE.BufferGeometry()
    const n = (cols + 1) * (rows + 1)
    const pos = new Float32Array(3 * n)
    const uv = new Float32Array(2 * n)
    const idx: number[] = []
    for (let r = 0; r <= rows; r++)
        for (let c = 0; c <= cols; c++) {
            const k = r * (cols + 1) + c
            uv[2 * k] = c / cols
            uv[2 * k + 1] = 1 - r / rows
        }
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
            const a = r * (cols + 1) + c
            const b = a + 1
            const d = a + cols + 1
            const e = d + 1
            idx.push(a, d, b, b, d, e)
        }
    g.setIndex(idx)
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2))
    return g
}

// ─────────────────────────────────────────────────────────────── engine

let softwareGL: boolean | null = null
function isSoftwareGL(): boolean {
    if (softwareGL !== null) return softwareGL
    softwareGL = false
    try {
        const c = document.createElement("canvas")
        const gl = c.getContext("webgl2") || c.getContext("webgl")
        if (gl) {
            const dbg = gl.getExtension("WEBGL_debug_renderer_info")
            const name = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
            softwareGL = /swiftshader|llvmpipe|software|basic render/i.test(name)
            gl.getExtension("WEBGL_lose_context")?.loseContext()
        }
    } catch {
        softwareGL = false
    }
    return softwareGL
}

interface EngineParams {
    pal: Palette
    pattern: Exclude<Pattern, "auto">
    ornament: Ornament
    border: boolean
    seal: boolean
    sealSize: number
    letter: WaxEnvelopeLetter
    heading: Face
    names: Face
    text: Face
    sealFace: Face
    scale: number
    place: WaxEnvelopePlacement
    opening: WaxEnvelopeOpening
    pointer: WaxEnvelopePointer
    speed: number
    adv: WaxEnvelopeAdvanced
}

interface Engine {
    set(p: EngineParams): void
    dispose(): void
}

function createEngine(root: HTMLDivElement, canvas: HTMLCanvasElement, initial: EngineParams): Engine {
    let P = initial
    let disposed = false
    const reduceMq = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
    let reduce = !!reduceMq?.matches

    // Software GL (Chrome's fallback on blocklisted GPUs) pays per sample:
    // drop MSAA, use a smaller shadow map and draw at 1× there.
    const light = isSoftwareGL()
    let renderer: THREE.WebGLRenderer
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: !light,
            alpha: true,
            premultipliedAlpha: true,
            powerPreference: "low-power",
            preserveDrawingBuffer: false,
        })
    } catch {
        // No WebGL: the CSS Background stays.
        return { set() {}, dispose() {} }
    }
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.NeutralToneMapping
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const scene = new THREE.Scene()
    // Studio reflections; a render target, so it is rebuilt after context loss.
    const buildEnv = () => {
        const pmrem = new THREE.PMREMGenerator(renderer)
        const room = new RoomEnvironment()
        const rt = pmrem.fromScene(room, 0.04)
        room.dispose()
        pmrem.dispose()
        return rt
    }
    let envRT = buildEnv()
    scene.environment = envRT.texture
    scene.environmentIntensity = 0.5

    const camera = new THREE.PerspectiveCamera(30, REF_W / REF_H, 0.05, 60)
    const hemi = new THREE.HemisphereLight("#ffffff", "#d9cbb8", 0.85)
    scene.add(hemi)
    const key = new THREE.DirectionalLight("#fff6ec", 2.3)
    key.castShadow = true
    key.shadow.mapSize.set(light ? 1024 : 2048, light ? 1024 : 2048)
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.1, far: 20 })
    key.shadow.bias = -4e-4
    key.shadow.normalBias = 0.012
    key.target.position.set(0, 0.9, 0)
    scene.add(key, key.target)

    const groundMat = new THREE.ShadowMaterial({ opacity: P.adv.shadow, color: "#3b2b1c" })
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat)
    ground.rotation.x = -PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    // Envelope: outer group (moves aside when the letter comes forward),
    // lean group (leans back against nothing, as if propped).
    const envOuter = new THREE.Group()
    const envLean = new THREE.Group()
    scene.add(envOuter)
    envOuter.add(envLean)

    // Paper fibre bump, shared.
    const fibre = canvasTex(256, 256, false)
    {
        const x = fibre.x
        x.fillStyle = "#808080"
        x.fillRect(0, 0, 256, 256)
        const r = rng(11)
        for (let k = 0; k < 900; k++) {
            const px = r() * 256
            const py = r() * 256
            const a = r() * PI
            const l = 4 + r() * 14
            x.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.10)"
            x.lineWidth = 0.6 + r() * 0.8
            for (const ox of [-256, 0, 256])
                for (const oy of [-256, 0, 256]) {
                    x.beginPath()
                    x.moveTo(px + ox - Math.cos(a) * l, py + oy - Math.sin(a) * l)
                    x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l)
                    x.stroke()
                }
        }
        grain(x, 256, 256, 0.5)
        fibre.t.wrapS = fibre.t.wrapT = THREE.RepeatWrapping
        fibre.t.repeat.set(4, 3)
        fibre.t.needsUpdate = true
    }
    const fibreFor = (rx: number, ry: number) => {
        const t = fibre.t.clone()
        t.repeat.set(rx, ry)
        t.needsUpdate = true
        return t
    }
    const fibreEnv = fibreFor(5, 3.4)
    const fibreFlap = fibreFor(5, 2)
    const fibreLetter = fibreFor(4, 6)

    const paperMat = (map: THREE.Texture, bump: THREE.Texture, extra: THREE.MeshStandardMaterialParameters = {}) =>
        new THREE.MeshStandardMaterial({ map, roughness: 0.78, shadowSide: THREE.DoubleSide, bumpMap: bump, bumpScale: 1, ...extra })

    // Textures
    const V = 691 // 1024 × 691 envelope face (1.6 × 1.08)
    const frontT = canvasTex(1024, V)
    const linerT = canvasTex(1024, V)
    const plainT = canvasTex(256, 256)
    const FH = 415 // 1024 × 415 flap (1.6 × 0.648)
    const flapOutT = canvasTex(1024, FH)
    const flapInT = canvasTex(1024, FH)
    const sealBumpT = canvasTex(256, 256, false)
    const LW = 1120
    const LH = 1600
    const letterInT = canvasTex(LW, LH)
    const letterOutT = canvasTex(LW, LH)
    const allTex = [frontT, linerT, plainT, flapOutT, flapInT, sealBumpT, letterInT, letterOutT]
    for (const t of allTex) t.t.anisotropy = aniso

    // Back panel (liner side faces the viewer) and its outside.
    const backMat = paperMat(linerT.t, fibreEnv)
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), backMat)
    back.position.set(0, 0.54, -0.016)
    back.castShadow = back.receiveShadow = true
    const backOutMat = paperMat(plainT.t, fibreEnv, { side: THREE.BackSide })
    const backOut = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), backOutMat)
    backOut.position.copy(back.position)

    // Front pocket: rectangle with a V notch down to the centre.
    const pocketShape = new THREE.Shape()
    pocketShape.moveTo(-0.8, 0)
    pocketShape.lineTo(0.8, 0)
    pocketShape.lineTo(0.8, 1.08)
    pocketShape.lineTo(0, 0.54)
    pocketShape.lineTo(-0.8, 1.08)
    pocketShape.closePath()
    const pocketGeo = new THREE.ShapeGeometry(pocketShape)
    {
        const p = pocketGeo.attributes.position
        const uv = pocketGeo.attributes.uv
        for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + 0.8) / 1.6, p.getY(k) / 1.08)
    }
    const pocketMat = paperMat(frontT.t, fibreEnv)
    const pocket = new THREE.Mesh(pocketGeo, pocketMat)
    pocket.position.z = 0.002
    pocket.castShadow = pocket.receiveShadow = true
    const pocketInMat = paperMat(plainT.t, fibreEnv, { side: THREE.BackSide })
    const pocketIn = new THREE.Mesh(pocketGeo, pocketInMat)
    pocketIn.position.z = 0.002

    const edgeMat = paperMat(plainT.t, fibreEnv, { side: THREE.DoubleSide })
    const edges: THREE.Mesh[] = []
    for (const s of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 1.08), edgeMat)
        m.rotation.y = PI / 2
        m.position.set((1.6 * s) / 2, 0.54, -0.007)
        edges.push(m)
    }
    {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.018), edgeMat)
        m.rotation.x = PI / 2
        m.position.set(0, 5e-4, -0.007)
        edges.push(m)
    }
    envLean.add(back, backOut, pocket, pocketIn, ...edges)

    // Flap: a bent strip whose mesh is cut to the flap's own outline, so its
    // edges are real geometry (smoothed by MSAA) rather than an alpha cutout,
    // which stair-steps along the diagonals. Outline in flap-texture px, hinge
    // on top: straight sides over the hinge, two straight edges down to a
    // rounded tip (a quadratic from (582,367) via (512,411) to (442,367),
    // whose lowest point is y 389).
    const hingeRows = Math.ceil(((FLAP_HINGE_R * PI) / FLAP_LEN) * FH) + 3
    const TIP_Y = 367
    const TIP_HW = 70
    const TIP_DEPTH = 44
    const tipAt = (t: number): [number, number] => [512 + TIP_HW - 2 * TIP_HW * t, TIP_Y + 2 * TIP_DEPTH * t * (1 - t)]
    const flapOutline: [number, number][] = [[0, 0], [1024, 0], [1024, hingeRows]]
    for (let i = 0; i <= 16; i++) flapOutline.push(tipAt(i / 16))
    flapOutline.push([0, hingeRows])
    /** The outline inset by `o` px on every side but the hinge, at a constant
     *  perpendicular distance (mitred corners). */
    const flapInset = (o: number): [number, number][] => {
        const P = flapOutline
        const n = P.length
        const lines: [number, number, number][] = [] // nx, ny, c with p·n = c
        for (let i = 0; i < n; i++) {
            const a = P[i]
            const b = P[(i + 1) % n]
            const dx = b[0] - a[0]
            const dy = b[1] - a[1]
            const l = Math.hypot(dx, dy) || 1
            const nx = -dy / l
            const ny = dx / l
            lines.push([nx, ny, a[0] * nx + a[1] * ny + (i === 0 ? 0 : o)])
        }
        return P.map((p, i) => {
            const A = lines[(i + n - 1) % n]
            const B = lines[i]
            const det = A[0] * B[1] - A[1] * B[0]
            if (Math.abs(det) < 1e-4) return [p[0] + B[0] * o, p[1] + B[1] * o] as [number, number]
            return [(A[2] * B[1] - A[1] * B[2]) / det, (A[0] * B[2] - A[2] * B[0]) / det] as [number, number]
        })
    }
    const tracePoly = (x: CanvasRenderingContext2D, pts: [number, number][]) => {
        x.beginPath()
        pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])))
        x.closePath()
    }
    // Mesh rows (texture y, half-width): over the hinge, down the straight
    // edges, then evenly along the tip curve.
    const flapRows: [number, number][] = []
    for (let i = 0; i <= 4; i++) flapRows.push([(hingeRows * i) / 4, 512])
    for (let i = 1; i <= 40; i++) {
        const t = i / 40
        flapRows.push([lerp(hingeRows, TIP_Y, t), lerp(512, TIP_HW, t)])
    }
    for (let i = 1; i <= 12; i++) {
        const [cx, cy] = tipAt((i / 12) * 0.5)
        flapRows.push([cy, Math.max(0.5, cx - 512)])
    }
    const flapGeo = gridGeo(FLAP_COLS, flapRows.length - 1)
    {
        const uv = flapGeo.attributes.uv.array as Float32Array
        flapRows.forEach(([cy, hw], r) => {
            for (let k = 0; k <= FLAP_COLS; k++) {
                const j = (r * (FLAP_COLS + 1) + k) * 2
                uv[j] = (512 - hw + (2 * hw * k) / FLAP_COLS) / 1024
                uv[j + 1] = 1 - cy / FH
            }
        })
    }
    const flapMat = new THREE.MeshStandardMaterial({ map: flapOutT.t, roughness: 0.78, shadowSide: THREE.DoubleSide, bumpMap: fibreFlap, bumpScale: 1 })
    const flapInMat = new THREE.MeshStandardMaterial({ map: flapInT.t, roughness: 0.8, side: THREE.BackSide, bumpMap: fibreFlap, bumpScale: 1 })
    const flap = new THREE.Mesh(flapGeo, flapMat)
    const flapIn = new THREE.Mesh(flapGeo, flapInMat)
    flap.castShadow = true
    flap.receiveShadow = flapIn.receiveShadow = true
    flap.frustumCulled = flapIn.frustumCulled = false
    envLean.add(flap, flapIn)

    // Wax seal: lathe rim + bump-embossed face, riding on the flap.
    const sealGroup = new THREE.Group()
    envLean.add(sealGroup)
    const sealProfile = [
        [0, 0],
        [0.118, 0],
        [0.127, 0.005],
        [0.126, 0.014],
        [0.119, 0.021],
        [0.106, 0.024],
        [0, 0.024],
    ].map(([a, b]) => new THREE.Vector2(a, b))
    const sealRimMat = new THREE.MeshPhysicalMaterial({ color: P.pal.seal, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.32 })
    const sealRim = new THREE.Mesh(new THREE.LatheGeometry(sealProfile, 72), sealRimMat)
    sealRim.castShadow = true
    const sealFaceMat = new THREE.MeshPhysicalMaterial({ color: P.pal.seal, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.3, bumpMap: sealBumpT.t, bumpScale: 4 })
    const sealFace = new THREE.Mesh(new THREE.CircleGeometry(0.106, 72), sealFaceMat)
    sealFace.rotation.x = -PI / 2
    sealFace.position.y = 0.0244
    const sealScale = new THREE.Group()
    sealScale.add(sealRim, sealFace)
    sealGroup.add(sealScale)

    // Letter: folded sheet; front = inside (picture), back = outside.
    const letterGeo = gridGeo(LETTER_COLS, LETTER_ROWS)
    const letterMat = new THREE.MeshStandardMaterial({ map: letterInT.t, roughness: 0.9, shadowSide: THREE.DoubleSide, bumpMap: fibreLetter, bumpScale: 1 })
    const letterOutMat = new THREE.MeshStandardMaterial({ map: letterOutT.t, roughness: 0.9, side: THREE.BackSide, bumpMap: fibreLetter, bumpScale: 1 })
    const letter = new THREE.Group()
    const letterFront = new THREE.Mesh(letterGeo, letterMat)
    const letterBack = new THREE.Mesh(letterGeo, letterOutMat)
    letterFront.castShadow = true
    letterFront.receiveShadow = letterBack.receiveShadow = true
    letterFront.frustumCulled = letterBack.frustumCulled = false
    letter.add(letterFront, letterBack)
    scene.add(letter)

    // ───────────────────────────── painting (keyed, only on change)

    let keyEnv = ""
    let keySeal = ""
    let keyLetter = ""
    // Bumped whenever a face finishes loading, so keyed text repaints once.
    let fontEpoch = 0
    const doc = root.ownerDocument || document

    const onFontReady = () => {
        if (disposed) return
        fontEpoch++
        paint()
        if (ready && !lost && !raf) {
            pose()
            renderer.render(scene, camera)
        }
    }
    let fontTimer = 0
    const onFontsDone = () => {
        // loadingdone fires in bursts; one repaint per burst.
        clearTimeout(fontTimer)
        fontTimer = window.setTimeout(onFontReady, 30)
    }
    function loadFonts() {
        const { heading: h, names: n, text: t } = P
        ensureFont(doc, h, h.weight, h.italic, onFontReady)
        if (P.seal && P.letter.seal.trim()) ensureFont(doc, P.sealFace, P.sealFace.weight, P.sealFace.italic, onFontReady)
        ensureFont(doc, n, n.weight, n.italic, onFontReady)
        ensureFont(doc, t, t.weight, t.italic, onFontReady)
        ensureFont(doc, t, Math.min(900, t.weight + 100), t.italic, onFontReady)
        ensureFont(doc, t, t.weight, true, onFontReady)
    }

    function paintEnvelope() {
        const pal = P.pal
        {
            const x = frontT.x
            const g = x.createLinearGradient(0, 0, 0, V)
            g.addColorStop(0, pal.envelope)
            g.addColorStop(1, pal.envelopeShade)
            x.fillStyle = g
            x.fillRect(0, 0, 1024, V)
            const top = 0.4 * V
            x.save()
            x.beginPath()
            x.moveTo(-20, V + 20)
            x.quadraticCurveTo(245.76, 0.62 * V, 512, top)
            x.quadraticCurveTo(778.24, 0.62 * V, 1044, V + 20)
            x.closePath()
            x.shadowColor = "rgba(0,0,0,0.42)"
            x.shadowBlur = 24
            x.shadowOffsetY = -6
            const g2 = x.createLinearGradient(0, top, 0, V)
            g2.addColorStop(0, pal.envelope)
            g2.addColorStop(1, mixHex(pal.envelope, pal.envelopeShade, 0.6))
            x.fillStyle = g2
            x.fill()
            x.restore()
            x.strokeStyle = "rgba(255,255,255,0.07)"
            x.lineWidth = 2
            x.beginPath()
            x.moveTo(0, V)
            x.quadraticCurveTo(245.76, 0.62 * V, 512, top)
            x.quadraticCurveTo(778.24, 0.62 * V, 1024, V)
            x.stroke()
            grain(x, 1024, V, 0.08)
            frontT.t.needsUpdate = true
        }
        liner(linerT.x, 1024, V, pal, P.pattern, 5)
        linerT.t.needsUpdate = true
        {
            const x = plainT.x
            x.fillStyle = mixHex(pal.envelope, pal.envelopeShade, 0.4)
            x.fillRect(0, 0, 256, 256)
            grain(x, 256, 256, 0.08)
            plainT.t.needsUpdate = true
        }
        {
            // Painted past the outline (no transparent texels) so the mesh
            // edge samples the same colour on both sides: an even rim.
            const x = flapOutT.x
            const g = x.createLinearGradient(0, 0, 0, FH)
            g.addColorStop(0, pal.envelopeShade)
            g.addColorStop(0.1, pal.envelope)
            g.addColorStop(1, mixHex(pal.envelope, pal.envelopeShade, 0.25))
            x.fillStyle = g
            x.fillRect(0, 0, 1024, FH)
            grain(x, 1024, FH, 0.08)
            // Dark rim 3.5 px wide inside the edge, and the same tone outside it.
            tracePoly(x, flapOutline)
            x.rect(0, 0, 1024, FH)
            x.fillStyle = rgba(pal.envelopeShade, 0.85)
            x.fill("evenodd")
            x.save()
            tracePoly(x, flapOutline)
            x.clip()
            x.strokeStyle = rgba(pal.envelopeShade, 0.85)
            x.lineWidth = 7
            x.lineJoin = "round"
            x.stroke()
            x.restore()
            tracePoly(x, flapInset(5))
            x.strokeStyle = "rgba(255,255,255,0.07)"
            x.lineWidth = 2
            x.stroke()
            flapOutT.t.needsUpdate = true
        }
        {
            // Envelope paper everywhere (bleeds past the edge), the liner set
            // in by an even 16 px band along every cut edge.
            const x = flapInT.x
            x.fillStyle = pal.envelope
            x.fillRect(0, 0, 1024, FH)
            tracePoly(x, flapInset(16))
            x.save()
            x.clip()
            liner(x, 1024, FH, pal, P.pattern, 9)
            x.restore()
            flapInT.t.needsUpdate = true
        }
    }

    function paintSeal() {
        sealRimMat.color.set(P.pal.seal)
        sealFaceMat.color.set(P.pal.seal)
        const t = document.createElement("canvas")
        t.width = t.height = 256
        const a = t.getContext("2d")!
        a.fillStyle = "#7a7a7a"
        a.fillRect(0, 0, 256, 256)
        a.strokeStyle = "#c9c9c9"
        a.lineWidth = 9
        a.beginPath()
        a.arc(128, 128, 100, 0, 2 * PI)
        a.stroke()
        const S = P.sealFace
        const rows = P.letter.seal.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean)
        if (rows.length) {
            // Sized by length as the original monogram, times the Size field;
            // several lines shrink so the stack stays inside the rim.
            const len = Math.max(...rows.map((r) => r.length))
            const fit = len <= 1 ? 120 : len <= 3 ? 92 : 70
            const k = S.size / ((DEFAULT_SEAL_FONT.fontSize as number) * LETTER_PX)
            const stack = Math.min(1, 150 / (rows.length * fit * S.lineHeight))
            const n = fit * k * (rows.length > 1 ? stack : 1)
            drawField(a, rows.join("\n"), 128 + 0.34 * n, S, n, "#d8d8d8", (S.spacing / S.size) * n, S.weight, S.italic, 128, 180)
        } else {
            // No letters: the ornament is pressed instead.
            const s = P.ornament === "sprig" ? 0.66 : P.ornament === "heart" ? 1.05 : P.ornament === "rings" ? 1.25 : 1.35
            const emblem: Ornament = P.ornament === "none" ? "star" : P.ornament
            a.save()
            if (emblem === "sprig") {
                a.translate(128, 128)
                a.rotate(-0.42)
                a.translate(-128, -128)
            }
            ornament(a, emblem, emblem === "sprig" ? 122 : 128, emblem === "sprig" ? 136 : 128, s, "#d8d8d8")
            a.restore()
        }
        const x = sealBumpT.x
        x.clearRect(0, 0, 256, 256)
        x.filter = "blur(2px)"
        x.drawImage(t, 0, 0)
        x.filter = "none"
        sealBumpT.t.needsUpdate = true
    }

    function paintLetter() {
        const pal = P.pal
        const L = P.letter
        const H = P.heading
        const N = P.names
        const T = P.text
        const x = letterInT.x
        x.fillStyle = pal.paper
        x.fillRect(0, 0, LW, LH)
        grain(x, LW, LH, 0.06)
        if (P.border) {
            x.strokeStyle = pal.accent
            x.lineWidth = 3
            x.strokeRect(54, 54, 1012, 1492)
            x.lineWidth = 1.2
            x.strokeRect(68, 68, 984, 1464)
        }
        ornament(x, P.ornament, 560, 210, 1, rgba(pal.accent, 0.95))

        // The card, baseline by baseline (texture px). Text Font sizes are
        // set against the date line (46 at default); the others keep the
        // card's proportions to it, and its two headline lines (above the
        // names, the place) sit one weight heavier.
        const ts = T.size
        const tr = ts / 46
        const ns = N.size
        const nr = ns / 150
        const heavy = Math.min(900, T.weight + 100)

        // A field typed over several lines pushes the lines after it down;
        // each half of the card (above and below the fold) then re-centres
        // on its own baselines, kept clear of the ornament, the fold and the
        // border. With one line per field this is the card as designed.
        type Row = { text: string; y: number; f: Face; px: number; color: string; sp: number; w?: number; it?: boolean }
        const top: Row[] = [
            { text: L.heading, y: 420, f: H, px: H.size, color: pal.ink, sp: H.spacing },
            { text: L.subheading, y: 512, f: T, px: 26 * tr, color: mixHex(pal.accent, pal.ink, 0.35), sp: 7 + T.spacing * (26 / 46), w: heavy },
            { text: L.names, y: 680, f: N, px: ns, color: pal.script, sp: N.spacing },
        ]
        const bottom: Row[] = [
            { text: L.date, y: 960, f: T, px: ts, color: pal.ink, sp: T.spacing },
            { text: L.time, y: 1028, f: T, px: 38 * tr, color: mixHex(pal.ink, pal.muted, 0.4), sp: T.spacing * (38 / 46), it: true },
            { text: L.venue, y: 1190, f: T, px: 34 * tr, color: pal.ink, sp: 8 + T.spacing * (34 / 46), w: heavy },
            { text: L.address, y: 1240, f: T, px: 26 * tr, color: mixHex(pal.ink, pal.muted, 0.5), sp: T.spacing * (26 / 46) },
            { text: L.note, y: 1380, f: N, px: 66 * nr, color: mixHex(pal.accent, pal.ink, 0.25), sp: N.spacing * (66 / 150) },
            { text: L.reply, y: 1470, f: T, px: 22 * tr, color: pal.muted, sp: 2 + T.spacing * (22 / 46) },
        ]
        const flow = (rows: Row[], minTop: number, maxBase: number) => {
            let push = 0
            const first: number[] = []
            const extra: number[] = []
            let hiTop = Infinity
            let loBase = -Infinity
            for (const r of rows) {
                const n = r.text.split(/\r?\n/).filter((l) => l.trim()).length
                const e = Math.max(0, n - 1) * r.px * r.f.lineHeight
                first.push(r.y + push)
                extra.push(e)
                if (n) {
                    hiTop = Math.min(hiTop, r.y + push - 0.75 * r.px)
                    loBase = Math.max(loBase, r.y + push + e)
                }
                push += e
            }
            let shift = -push / 2
            if (isFinite(loBase)) shift = Math.min(shift, maxBase - loBase)
            if (isFinite(hiTop)) shift = Math.max(shift, Math.min(0, minTop - hiTop))
            rows.forEach((r, i) => drawField(x, r.text, first[i] + shift + extra[i] / 2, r.f, r.px, r.color, r.sp, r.w, r.it))
            return { first, shift }
        }
        flow(top, 250, 785)
        const lo = flow(bottom, 830, 1505)
        if (L.time.trim() || L.venue.trim()) {
            // diamond rule, riding between the time and the place
            const ry = 1092 + (lo.first[2] - 1190) + lo.shift
            x.strokeStyle = pal.accent
            x.lineWidth = 2
            x.beginPath()
            x.moveTo(440, ry)
            x.lineTo(546, ry)
            x.moveTo(574, ry)
            x.lineTo(680, ry)
            x.stroke()
            x.fillStyle = pal.accent
            x.beginPath()
            x.moveTo(560, ry - 10)
            x.lineTo(569, ry)
            x.lineTo(560, ry + 10)
            x.lineTo(551, ry)
            x.closePath()
            x.fill()
        }

        // crease
        const cg = x.createLinearGradient(0, 770, 0, 830)
        cg.addColorStop(0, "rgba(60,40,10,0)")
        cg.addColorStop(0.5, "rgba(60,40,10,0.08)")
        cg.addColorStop(1, "rgba(60,40,10,0)")
        x.fillStyle = cg
        x.fillRect(0, 770, LW, 60)
        letterInT.t.needsUpdate = true

        // Outside: what shows on the folded letter as it slides out.
        const o = letterOutT.x
        o.fillStyle = mixHex(pal.paper, "#000000", 0.035)
        o.fillRect(0, 0, LW, LH)
        grain(o, LW, LH, 0.06)
        o.save()
        o.translate(0, 400)
        o.scale(1, -1)
        o.translate(0, -400)
        if (L.outside.trim()) drawField(o, L.outside, 450, N, ns, pal.outsideInk, N.spacing)
        else ornament(o, P.ornament === "none" ? "sprig" : P.ornament, 560, 420, 1.25, rgba(pal.accent, 0.95))
        o.restore()
        letterOutT.t.needsUpdate = true
    }

    function paint() {
        const pal = P.pal
        const ke = [pal.envelope, pal.envelopeShade, pal.linerBg, pal.linerInk, P.pattern].join("|")
        if (ke !== keyEnv) {
            keyEnv = ke
            paintEnvelope()
        }
        const ks = JSON.stringify([pal.seal, P.ornament, P.letter.seal, P.sealFace, fontEpoch])
        if (ks !== keySeal) {
            keySeal = ks
            paintSeal()
        }
        const kl = JSON.stringify([pal, P.ornament, P.border, P.letter, P.heading, P.names, P.text, fontEpoch])
        if (kl !== keyLetter) {
            keyLetter = kl
            paintLetter()
        }
    }

    // ───────────────────────────── state

    let progress = 0 // timeline position, 0…TOTAL seconds
    let open = false
    let dirSign = 1 // +1 opening, −1 closing (flap/letter billow side)
    let ptrTX = 0
    let ptrTY = 0
    let ptrX = 0
    let ptrY = 0
    let hovered = false
    let peek = 0
    let nudgeT = -1
    let floatT = 0
    let spin = 0
    let spinV = 0
    let autoAt = 0
    let closeAt = 0
    let visible = true
    let pageVisible = document.visibilityState !== "hidden"
    let everVisible = false
    let ready = false
    let lost = false

    // drag
    let dragId = -1
    let dragMode: "none" | "pending" | "scrub" | "turn" = "none"
    let dragX0 = 0
    let dragY0 = 0
    let dragRectW = 1
    let dragRectH = 1
    let dragP0 = 0
    let spin0 = 0
    const hist: { t: number; v: number }[] = []

    const nowS = () => performance.now() / 1000

    // ───────────────────────────── pose

    const fY = new Float32Array(FLAP_ROWS + 1)
    const fZ = new Float32Array(FLAP_ROWS + 1)
    const fA = new Float32Array(FLAP_ROWS + 1)
    const lY = new Float32Array(LETTER_ROWS + 1)
    const lZ = new Float32Array(LETTER_ROWS + 1)
    const m4a = new THREE.Matrix4()
    const m4b = new THREE.Matrix4()
    const qa = new THREE.Quaternion()
    const qb = new THREE.Quaternion()
    const qs = new THREE.Quaternion()
    const va = new THREE.Vector3()
    const vb = new THREE.Vector3()
    const vs = new THREE.Vector3()
    const eul = new THREE.Euler()
    const target = new THREE.Vector3()
    const nrm = new THREE.Vector3()
    const tan = new THREE.Vector3()
    const xAxis = new THREE.Vector3(1, 0, 0)
    const yAxis = new THREE.Vector3(0, 1, 0)
    let aspect = REF_W / REF_H
    let viewW = REF_W
    let viewH = REF_H

    const fitDist = (w: number, h: number, margin = 1.1) => {
        const t = Math.tan((camera.fov * PI) / 360)
        return Math.max(h / 2 / t, w / 2 / (t * aspect)) * margin
    }

    function bendFlap(e: number) {
        const t = e - PI
        const a = FLAP_HINGE_R * Math.abs(t)
        const o = Math.sign(t)
        const billow = 0.32 * Math.sin(clamp(e, 0, PI)) * dirSign
        let y = 1.08
        let z = -0.016
        let d = PI
        let c = 0
        fY[0] = y
        fZ[0] = z
        fA[0] = d
        for (let r = 1; r <= FLAP_ROWS; r++) {
            for (let k = 0; k < 6; k++) {
                const m = c + FLAP_STEP / 2
                d = m < a ? PI + (o * m) / FLAP_HINGE_R : e - ((m - a) / FLAP_LEN) * billow
                y += -Math.cos(d) * FLAP_STEP
                z += Math.sin(d) * FLAP_STEP
                c += FLAP_STEP
            }
            fY[r] = y
            fZ[r] = z
            fA[r] = d
        }
        // Mesh rows sit at their own texture y along the bent strip.
        const arr = flapGeo.attributes.position.array as Float32Array
        for (let r = 0; r < flapRows.length; r++) {
            const [cy, hw] = flapRows[r]
            const s = Math.min((cy / FH) * FLAP_ROWS, FLAP_ROWS - 1e-6)
            const i0 = Math.floor(s)
            const f = s - i0
            const ry = lerp(fY[i0], fY[i0 + 1], f)
            const rz = lerp(fZ[i0], fZ[i0 + 1], f)
            const x0 = ((512 - hw) / 1024) * 1.6 - 0.8
            const dx = ((2 * hw) / 1024) * 1.6
            for (let k = 0; k <= FLAP_COLS; k++) {
                const n = (r * (FLAP_COLS + 1) + k) * 3
                arr[n] = x0 + (dx * k) / FLAP_COLS
                arr[n + 1] = ry
                arr[n + 2] = rz
            }
        }
        flapGeo.attributes.position.needsUpdate = true
        flapGeo.computeVertexNormals()

        const n0 = Math.floor(SEAL_ROW)
        const f = SEAL_ROW - n0
        const sy = lerp(fY[n0], fY[n0 + 1], f)
        const sz = lerp(fZ[n0], fZ[n0 + 1], f)
        const sa = lerp(fA[n0], fA[n0 + 1], f)
        nrm.set(0, Math.sin(sa), Math.cos(sa))
        tan.set(0, -Math.cos(sa), Math.sin(sa))
        m4a.makeBasis(xAxis, nrm, tan)
        sealGroup.quaternion.setFromRotationMatrix(m4a)
        sealGroup.position.set(0, sy, sz).addScaledVector(nrm, 0.0012)
        sealGroup.visible = P.seal
        sealScale.scale.setScalar(clamp(P.sealSize / 100, 0.4, 1.8))
    }

    function bendLetter(e: number) {
        const arr = letterGeo.attributes.position.array as Float32Array
        for (let r = 32; r <= LETTER_ROWS; r++) {
            lY[r] = 2 * (1 - r / LETTER_ROWS)
            lZ[r] = 0
        }
        const billow = 0.55 * Math.sin(clamp(e, 0, PI)) * dirSign
        let y = 1
        let z = 0
        let l = 1
        for (let r = 31; r >= 0; r--) {
            const st = (2 * (1 - r / LETTER_ROWS) - l) / 5
            for (let k = 0; k < 5; k++) {
                const m = l + st / 2 - 1
                const s = m < 0.004 * e ? m / 0.004 : Math.min(PI, e + billow * (m - 0.004 * e))
                y += Math.cos(s) * st
                z += Math.sin(s) * st
                l += st
            }
            lY[r] = y
            lZ[r] = z
        }
        for (let r = 0; r <= LETTER_ROWS; r++)
            for (let k = 0; k <= LETTER_COLS; k++) {
                const n = (r * (LETTER_COLS + 1) + k) * 3
                arr[n] = -0.7 + (1.4 * k) / LETTER_COLS
                arr[n + 1] = lY[r]
                arr[n + 2] = lZ[r]
            }
        letterGeo.attributes.position.needsUpdate = true
        letterGeo.computeVertexNormals()
    }

    function nudgeLift() {
        if (nudgeT < 0) return 0
        const u = nudgeT / 1.1
        if (u >= 1) return 0
        // lift, drop, small rebound
        return Math.sin(PI * Math.min(1, u / 0.55)) ** 2 * (u < 0.55 ? 1 : 0) + (u >= 0.55 ? 0.28 * Math.sin(PI * ((u - 0.55) / 0.45)) ** 2 : 0)
    }

    function pose() {
        const e = progress
        const f = clamp(P.pointer.follow / 5, 0, 2)
        const flapE = easeIO(span(e, 0, 0.85))
        const lift = (peek * 0.3 + nudgeLift() * 0.22) * (1 - flapE)
        const flapAngle = 1.12 * PI * flapE + lift
        const slide = 1.2 * easeIO(span(e, 0.8, 1.9))
        const fwd = easeIO(span(e, 1.7, 2.8))
        const unfold = easeIO(span(e, 2.5, 3.6))
        const camH = easeIO(span(e, 0.05, 1.5))
        const fl = reduce ? 0 : clamp(P.pointer.float / 10, 0, 1)
        const ft = floatT

        envOuter.position.set(-0.78 * fwd, 0, -0.95 * fwd)
        envOuter.rotation.set(0.05 * ptrY * f * (1 - fwd), 0.22 * ptrX * f * (1 - fwd) + 0.5 * fwd, 0)
        envLean.rotation.x = (-clamp(P.adv.lean, -10, 25) * PI) / 180

        bendFlap(flapAngle)
        bendLetter(PI * (1 - unfold))

        scene.updateMatrixWorld(true)
        m4a.copy(envLean.matrixWorld).multiply(m4b.makeTranslation(0, 0.03 + slide, -0.012))
        m4a.decompose(va, qa, vs)
        vb.set(0.16, 0.2 + fl * fwd * 0.012 * Math.sin(ft * 1.15), 0.45)
        qb.setFromEuler(
            eul.set(
                -0.05 + 0.06 * ptrY * f + fl * fwd * 0.018 * Math.sin(ft * 0.83 + 1),
                -0.12 + 0.18 * ptrX * f + fl * fwd * 0.03 * Math.sin(ft * 0.61),
                fl * fwd * 0.012 * Math.sin(ft * 0.97 + 2)
            )
        )
        letter.position.lerpVectors(va, vb, fwd)
        letter.quaternion.slerpQuaternions(qa, qb, fwd)
        if (spin !== 0) {
            // turn about the letter's vertical centre line
            qs.setFromAxisAngle(yAxis, spin * fwd)
            letter.quaternion.multiply(qs)
        }

        target.set(lerp(0, -0.05, fwd), lerp(lerp(0.56, 1.12, camH), 1.18, fwd), lerp(0, 0.1, fwd))
        const zoom = clamp(P.scale / 100, 0.1, 3)
        const dist = lerp(lerp(fitDist(1.8, 1.55), fitDist(2, 2.45), camH), fitDist(2.9, 2.55), fwd) / zoom
        const az = 0.05 * ptrX * f
        const el = (clamp(P.adv.pitch + P.place.tilt, -10, 80) * PI) / 180 - 0.03 * ptrY * f
        camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist)
        camera.lookAt(target)
        // Angle rolls the lens (positive turns the picture clockwise).
        camera.rotateZ((P.place.angle * PI) / 180)
        camera.setViewOffset(viewW, viewH, (-P.place.x / 100) * viewW, (-P.place.y / 100) * viewH, viewW, viewH)

        // Key light: from the panel angle, nudged by the pointer so sheen moves.
        const lf = ((P.adv.lightFrom + ptrX * P.adv.lightFollow * f) * PI) / 180
        const lh = (clamp(P.adv.lightHeight - ptrY * P.adv.lightFollow * 0.5 * f, 5, 89) * PI) / 180
        key.position.set(-(Math.sin(lf) * Math.cos(lh) * 4), 4 * Math.sin(lh) + 0.9, Math.cos(lf) * Math.cos(lh) * 4)
    }

    function applyLook() {
        key.shadow.radius = clamp(P.adv.softness, 0, 12)
        groundMat.opacity = clamp(P.adv.shadow, 0, 1)
        renderer.toneMappingExposure = clamp(P.adv.exposure, 0.4, 2)
        const g = clamp(P.adv.grain, 0, 10) / 10
        for (const m of [backMat, backOutMat, pocketMat, pocketInMat, edgeMat, flapMat, flapInMat, letterMat, letterOutMat]) m.bumpScale = 1.6 * g
        root.style.cursor = "pointer"
    }

    // ───────────────────────────── sizing

    let layoutW = 0
    let layoutH = 0
    let shown = 1
    let quality = 1
    let appliedPR = 0
    let appliedW = 0
    let appliedH = 0

    function applySize() {
        if (layoutW < 2 || layoutH < 2) return
        const dpr = light ? 1 : Math.min(2, (window.devicePixelRatio || 1) * clamp(shown, 1, 2))
        const budget = Math.sqrt(MAX_PIXELS / (layoutW * layoutH))
        const pr = Math.max(0.25, Math.min(dpr, budget) * quality)
        if (Math.abs(pr - appliedPR) < 1e-3 && layoutW === appliedW && layoutH === appliedH) return
        appliedPR = pr
        appliedW = layoutW
        appliedH = layoutH
        renderer.setPixelRatio(pr)
        renderer.setSize(layoutW, layoutH, false)
        aspect = layoutW / layoutH
        viewW = layoutW
        viewH = layoutH
        camera.aspect = aspect
        camera.updateProjectionMatrix()
        // A resize wipes the buffer: redraw in the same task.
        if (ready && !lost) {
            pose()
            renderer.render(scene, camera)
        }
    }

    const ro =
        typeof ResizeObserver !== "undefined"
            ? new ResizeObserver((entries) => {
                  const r = entries[0].contentRect
                  layoutW = Math.max(1, Math.round(r.width))
                  layoutH = Math.max(1, Math.round(r.height))
                  const b = root.getBoundingClientRect()
                  const s = layoutW > 0 ? b.width / layoutW : 1
                  if (Math.abs(s - shown) / Math.max(shown, 1e-3) > 0.05) shown = s
                  applySize()
                  requestDraw()
              })
            : null
    {
        const cs = getComputedStyle(root)
        layoutW = Math.max(1, Math.round(parseFloat(cs.width) || root.clientWidth || REF_W))
        layoutH = Math.max(1, Math.round(parseFloat(cs.height) || root.clientHeight || REF_H))
        const b = root.getBoundingClientRect()
        shown = layoutW > 0 && b.width > 0 ? b.width / layoutW : 1
    }
    ro?.observe(root)

    // ───────────────────────────── loop

    let raf = 0
    let lastTick = 0
    let lastDraw = 0
    let cadence = 1000 / 60
    const gaps: number[] = []
    let wakeTimer = 0
    // quality ladder
    const drawnGaps: number[] = []
    let activeFrames = 0
    let goodSince = 0
    let probe: { at: number; before: number; prev: number } | null = null
    let banUntil = 0

    function requestDraw() {
        if (disposed || !ready || lost) return
        if (!raf && visible && pageVisible) {
            lastTick = 0
            raf = requestAnimationFrame(tick)
        }
    }

    function wakeIn(sec: number) {
        clearTimeout(wakeTimer)
        wakeTimer = window.setTimeout(requestDraw, Math.max(0, sec) * 1000 + 30)
    }

    const median = (a: number[]) => {
        const s = a.slice().sort((x, y) => x - y)
        return s[s.length >> 1] || 0
    }

    function ladder(now: number, gap: number, period: number) {
        activeFrames++
        if (activeFrames < 30) return
        drawnGaps.push(gap)
        if (drawnGaps.length > 20) drawnGaps.shift()
        if (drawnGaps.length < 12) return
        const med = median(drawnGaps)
        const tgt = clamp(period, 16, 33.4)
        if (probe) {
            if (now - probe.at > 1500) {
                if (med > probe.before * 0.88) {
                    // didn't buy anything: slow display, not slow GPU
                    quality = probe.prev
                    banUntil = now + 30000
                    applySize()
                }
                probe = null
                drawnGaps.length = 0
            }
            return
        }
        if (med > tgt * 1.35 && quality > 0.6 && now > banUntil) {
            probe = { at: now, before: med, prev: quality }
            quality = Math.max(0.6, quality * 0.85)
            applySize()
            drawnGaps.length = 0
            goodSince = now
        } else if (med < tgt * 1.1) {
            if (quality < 1 && now - goodSince > 4000) {
                quality = Math.min(1, quality / 0.85)
                applySize()
                goodSince = now
                drawnGaps.length = 0
            }
        } else goodSince = now
    }

    function step(dt: number): boolean {
        let busy = false
        const sp = Math.pow(2, (clamp(P.speed, 0, 10) - 5) / 2.9)
        const prevP = progress
        if (dragMode !== "scrub") {
            const tgt = open ? TOTAL : 0
            if (reduce) progress = tgt
            else {
                const rate = (open ? 1 : CLOSE_RATE) * Math.max(0.05, sp)
                progress = progress < tgt ? Math.min(tgt, progress + dt * rate) : Math.max(tgt, progress - dt * rate)
            }
            dirSign = open ? 1 : -1
        }
        if (progress !== prevP) busy = true

        const k = 1 - Math.exp(-6 * dt)
        ptrX += (ptrTX - ptrX) * k
        ptrY += (ptrTY - ptrY) * k
        if (Math.abs(ptrTX - ptrX) + Math.abs(ptrTY - ptrY) > 2e-4) busy = true
        else {
            ptrX = ptrTX
            ptrY = ptrTY
        }

        const peekT = P.pointer.peek && hovered && !open && progress < 0.02 && dragMode === "none" ? 1 : 0
        if (reduce) peek = peekT
        else peek += (peekT - peek) * (1 - Math.exp(-9 * dt))
        if (Math.abs(peekT - peek) > 1e-3) busy = true
        else peek = peekT

        if (nudgeT >= 0) {
            nudgeT += dt
            busy = true
            if (nudgeT > 1.1) nudgeT = -1
        }

        if (dragMode !== "turn") {
            // critically damped return of the turned letter
            let left = dt
            while (left > 1e-6) {
                const h = Math.min(0.004, left)
                const w = 9
                spinV += (-w * w * spin - 2 * w * spinV) * h
                spin += spinV * h
                left -= h
            }
            if (Math.abs(spin) < 1e-4 && Math.abs(spinV) < 1e-3) {
                spin = 0
                spinV = 0
            } else busy = true
        } else busy = true
        if (dragMode === "scrub") busy = true
        return busy
    }

    function scheduleIdle() {
        const t = nowS()
        // Auto open / loop
        if (P.opening.openOn === "auto" && everVisible && dragMode === "none") {
            if (!open && progress === 0) {
                if (t >= autoAt) setOpen(true)
                else wakeIn(autoAt - t)
            } else if (open && progress >= TOTAL && P.opening.loop) {
                if (!closeAt) closeAt = t + Math.max(0.5, P.opening.hold)
                if (t >= closeAt) setOpen(false)
                else wakeIn(closeAt - t)
            }
        }
        // Nudge
        if (P.opening.nudge && !reduce && !open && progress === 0 && !hovered && nudgeT < 0 && dragMode === "none" && !(P.opening.openOn === "auto" && t < autoAt)) {
            if (!nudgeAt) nudgeAt = t + 3.5
            if (t >= nudgeAt) {
                nudgeT = 0
                nudgeAt = t + 5.5
                requestDraw()
            } else wakeIn(nudgeAt - t)
        }
    }
    let nudgeAt = 0

    function tick(now: number) {
        raf = 0
        if (disposed || lost || !visible || !pageVisible) return
        if (lastTick) {
            const g = now - lastTick
            if (g > 2 && g < 100) {
                gaps.push(g)
                if (gaps.length > 9) gaps.shift()
                if (gaps.length === 9) cadence = Math.min(cadence, median(gaps))
            }
        }
        lastTick = now
        if (!lastDraw) lastDraw = now - 1000 / 60

        const floating = !reduce && P.pointer.float > 0 && progress > 1.7
        // Peek ahead: are we animating?
        const anim = progress !== (open ? TOTAL : 0) || dragMode !== "none" || nudgeT >= 0 || spin !== 0 || Math.abs(ptrTX - ptrX) + Math.abs(ptrTY - ptrY) > 2e-4 || Math.abs(peek - (P.pointer.peek && hovered && !open && progress < 0.02 ? 1 : 0)) > 1e-3
        const period = anim ? 1000 / 60 : 1000 / 30
        const n = Math.max(1, Math.round(period / cadence))
        if (now - lastDraw < (n - 0.5) * cadence) {
            raf = requestAnimationFrame(tick)
            return
        }
        const gap = now - lastDraw
        const dt = Math.min(0.05, gap / 1000)
        lastDraw = now
        if (floating) floatT += dt
        const busy = step(dt)
        pose()
        renderer.render(scene, camera)
        if (busy) ladder(now, gap, period)
        else activeFrames = 0
        if (busy || floating) raf = requestAnimationFrame(tick)
        else {
            lastDraw = 0
            if (quality < 1) {
                // at rest: show the still at full resolution
                quality = 1
                probe = null
                applySize()
            }
            scheduleIdle()
        }
    }

    function setOpen(v: boolean) {
        if (open === v) return
        open = v
        closeAt = 0
        nudgeT = -1
        if (!v) autoAt = nowS() + Math.max(0.3, P.opening.delay)
        requestDraw()
    }

    // ───────────────────────────── pointer

    function onEnter(e: PointerEvent) {
        if (e.pointerType === "mouse") {
            hovered = true
            nudgeT = -1
            requestDraw()
        }
    }
    function onMove(e: PointerEvent) {
        if (dragId === e.pointerId && dragMode !== "none") {
            handleDrag(e)
            return
        }
        if (e.pointerType !== "mouse" && dragId !== e.pointerId) return
        const r = root.getBoundingClientRect()
        if (r.width < 1 || r.height < 1) return
        const tx = ((e.clientX - r.left) / r.width) * 2 - 1
        const ty = ((e.clientY - r.top) / r.height) * 2 - 1
        if (tx === ptrTX && ty === ptrTY) return
        ptrTX = clamp(tx, -1, 1)
        ptrTY = clamp(ty, -1, 1)
        hovered = e.pointerType === "mouse"
        requestDraw()
    }
    function onLeave() {
        if (dragMode !== "none") return
        hovered = false
        ptrTX = ptrTY = 0
        requestDraw()
    }
    function onDown(e: PointerEvent) {
        if (e.button !== 0 && e.pointerType === "mouse") return
        if (e.pointerType === "mouse") e.preventDefault()
        const r = root.getBoundingClientRect()
        dragId = e.pointerId
        dragMode = "pending"
        dragX0 = e.clientX
        dragY0 = e.clientY
        dragRectW = Math.max(1, r.width)
        dragRectH = Math.max(1, r.height)
        dragP0 = progress
        spin0 = spin
        hist.length = 0
        nudgeT = -1
        try {
            root.setPointerCapture(e.pointerId)
        } catch {
            /* capture is best effort */
        }
    }
    function handleDrag(e: PointerEvent) {
        if (e.pointerType === "mouse" && e.buttons === 0) {
            finishDrag(false)
            return
        }
        const a = (P.place.angle * PI) / 180
        const dx = e.clientX - dragX0
        const dy = e.clientY - dragY0
        const up = dx * Math.sin(a) - dy * Math.cos(a)
        const right = dx * Math.cos(a) + dy * Math.sin(a)
        if (dragMode === "pending") {
            if (Math.hypot(dx, dy) < 8 || !P.pointer.drag) return
            const letterOut = open && progress > 2.75
            if (Math.abs(right) > Math.abs(up) && letterOut) dragMode = "turn"
            else if (Math.abs(up) >= Math.abs(right)) {
                dragMode = "scrub"
                dragP0 = progress
                dragY0 = e.clientY
                dragX0 = e.clientX
                return
            } else return
        }
        const t = performance.now()
        if (dragMode === "scrub") {
            const nv = clamp(dragP0 + (up / (dragRectH * 0.55)) * TOTAL, 0, TOTAL)
            if (nv !== progress) dirSign = nv > progress ? 1 : -1
            progress = nv
            hist.push({ t, v: progress })
        } else if (dragMode === "turn") {
            spin = clamp(spin0 + (right / (dragRectW * 0.32)) * PI, -PI, PI)
            spinV = 0
            hist.push({ t, v: spin })
        }
        while (hist.length > 1 && t - hist[0].t > 100) hist.shift()
        requestDraw()
    }
    function velocity() {
        if (hist.length < 2) return 0
        const a = hist[0]
        const b = hist[hist.length - 1]
        const dt = (b.t - a.t) / 1000
        return dt > 0.008 ? (b.v - a.v) / dt : 0
    }
    function finishDrag(tap: boolean) {
        const mode = dragMode
        dragMode = "none"
        dragId = -1
        if (mode === "pending" && tap) setOpen(!open)
        else if (mode === "scrub") {
            const v = velocity()
            if (v > 1.2) open = true
            else if (v < -1.2) open = false
            else open = progress > TOTAL * 0.32
            closeAt = 0
            if (!open) autoAt = nowS() + Math.max(0.3, P.opening.delay)
        } else if (mode === "turn") {
            spinV = clamp(velocity(), -20, 20)
        }
        requestDraw()
    }
    function onUp(e: PointerEvent) {
        if (e.pointerId !== dragId) return
        const moved = Math.hypot(e.clientX - dragX0, e.clientY - dragY0)
        finishDrag(dragMode === "pending" && moved < 8)
        try {
            root.releasePointerCapture(e.pointerId)
        } catch {
            /* already released */
        }
        if (e.pointerType !== "mouse") {
            hovered = false
            ptrTX = ptrTY = 0
        }
    }
    function onCancel(e: PointerEvent) {
        if (e.pointerId !== dragId) return
        finishDrag(false)
    }
    const onLostCapture = (e: PointerEvent) => {
        if (e.pointerId === dragId && dragMode !== "none") finishDrag(false)
    }
    const noSelect = (e: Event) => {
        if (dragMode !== "none") e.preventDefault()
    }

    root.addEventListener("pointerenter", onEnter)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onCancel)
    root.addEventListener("lostpointercapture", onLostCapture)
    root.addEventListener("dragstart", noSelect)
    root.addEventListener("selectstart", noSelect)

    // ───────────────────────────── visibility, context

    const io =
        typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver((es) => {
                  const was = visible
                  visible = es.some((x) => x.isIntersecting)
                  if (visible && !everVisible) {
                      everVisible = true
                      autoAt = nowS() + Math.max(0, P.opening.delay)
                  }
                  if (visible && !was) requestDraw()
                  if (visible) scheduleIdle()
              })
            : null
    if (io) io.observe(root)
    else {
        everVisible = true
        autoAt = nowS() + Math.max(0, P.opening.delay)
    }
    const onVis = () => {
        pageVisible = document.visibilityState !== "hidden"
        if (pageVisible) requestDraw()
    }
    document.addEventListener("visibilitychange", onVis)
    const onReduce = () => {
        reduce = !!reduceMq?.matches
        requestDraw()
    }
    reduceMq?.addEventListener?.("change", onReduce)

    const onLost = (e: Event) => {
        e.preventDefault()
        lost = true
        cancelAnimationFrame(raf)
        raf = 0
        canvas.style.opacity = "0"
    }
    const onRestored = () => {
        lost = false
        envRT.dispose()
        envRT = buildEnv()
        scene.environment = envRT.texture
        for (const t of allTex) t.t.needsUpdate = true
        fibre.t.needsUpdate = true
        appliedPR = 0
        applySize()
        if (ready) {
            pose()
            renderer.render(scene, camera)
            canvas.style.opacity = "1"
        }
        requestDraw()
    }
    canvas.addEventListener("webglcontextlost", onLost, false)
    canvas.addEventListener("webglcontextrestored", onRestored, false)

    // ───────────────────────────── start

    loadFonts()
    doc.fonts?.addEventListener?.("loadingdone", onFontsDone)
    paint()
    applyLook()
    applySize()
    pose()
    const reveal = () => {
        if (disposed) return
        ready = true
        appliedPR = 0
        applySize()
        pose()
        renderer.render(scene, camera)
        canvas.style.opacity = "1"
        scheduleIdle()
    }
    // Compile off the main thread where the driver allows, so the frame
    // never sits empty while shaders build.
    renderer.compileAsync(scene, camera).then(reveal, reveal)

    return {
        set(p: EngineParams) {
            const prev = P
            P = p
            loadFonts()
            paint()
            applyLook()
            if (p.opening.openOn === "auto" && (prev.opening.openOn !== "auto" || p.opening.delay !== prev.opening.delay)) autoAt = nowS() + Math.max(0, p.opening.delay)
            if (p.opening.hold !== prev.opening.hold) closeAt = 0
            if (ready && !lost && !raf) {
                pose()
                renderer.render(scene, camera)
            }
            requestDraw()
            scheduleIdle()
        },
        dispose() {
            disposed = true
            clearTimeout(wakeTimer)
            clearTimeout(fontTimer)
            doc.fonts?.removeEventListener?.("loadingdone", onFontsDone)
            cancelAnimationFrame(raf)
            ro?.disconnect()
            io?.disconnect()
            document.removeEventListener("visibilitychange", onVis)
            reduceMq?.removeEventListener?.("change", onReduce)
            root.removeEventListener("pointerenter", onEnter)
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointerdown", onDown)
            root.removeEventListener("pointerup", onUp)
            root.removeEventListener("pointercancel", onCancel)
            root.removeEventListener("lostpointercapture", onLostCapture)
            root.removeEventListener("dragstart", noSelect)
            root.removeEventListener("selectstart", noSelect)
            canvas.removeEventListener("webglcontextlost", onLost)
            canvas.removeEventListener("webglcontextrestored", onRestored)
            scene.traverse((o) => {
                const m = o as THREE.Mesh
                if (m.isMesh) {
                    m.geometry.dispose()
                    const mats = Array.isArray(m.material) ? m.material : [m.material]
                    mats.forEach((x) => x.dispose())
                }
            })
            for (const t of allTex) t.t.dispose()
            fibre.t.dispose()
            fibreEnv.dispose()
            fibreFlap.dispose()
            fibreLetter.dispose()
            envRT.dispose()
            renderer.dispose()
        },
    }
}

// ─────────────────────────────────────────────────────────────── component

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

export default function WaxEnvelope({
    letter = {"date":"Saturday · 14 November 2026","note":"Dinner & dancing to follow","time":"six o'clock in the evening","names":"Lina & Omar","reply":"Kindly reply by 1 November","venue":"THE GLASSHOUSE","address":"Rua das Flores 12 · Lisbon","heading":"You're invited","outside":"For you","subheading":"TO THE WEDDING OF"},
    background = "#000000",
    headingFont = {"variant":"Regular","fontSize":44,"fontStyle":"italic","textAlign":"center","fontFamily":"Playfair Display","fontWeight":500,"lineHeight":1.1,"letterSpacing":0},
    namesFont = {"variant":"Regular","fontSize":56,"fontStyle":"normal","textAlign":"center","fontFamily":"Caveat","fontWeight":700,"lineHeight":1,"letterSpacing":0},
    textFont = {"variant":"Regular","fontSize":17,"fontStyle":"normal","textAlign":"center","fontFamily":"Inter","fontWeight":500,"lineHeight":1.4,"letterSpacing":0},
    sealFont = {"variant":"Regular","fontSize":42,"fontStyle":"italic","textAlign":"center","fontFamily":"Playfair Display","fontWeight":700,"lineHeight":1,"letterSpacing":0},
    look = "navy",
    colors = {"ink":"#1e2a44","seal":"#8b1d24","muted":"#8c8c8c","paper":"#f8f2e6","accent":"#cda85e","script":"#1e2a44","linerBg":"#17223a","envelope":"#24324f","linerInk":"#cda85e","outsideInk":"#1e2a44","envelopeShade":"#18223a"},
    envelope = {"seal":true,"border":true,"pattern":"auto","ornament":"sprig","sealSize":100},
    scale = 100,
    placement = {"x":0,"y":0,"tilt":0,"angle":0},
    opening = {"hold":4,"loop":false,"delay":1.2,"nudge":true,"openOn":"tap"},
    pointer = {"drag":true,"peek":true,"float":3,"follow":5},
    speed = 5,
    advanced = {"lean":6,"grain":3,"pitch":11,"shadow":0.2,"exposure":1,"softness":5,"lightFrom":30,"lightFollow":10,"lightHeight":55},
    style,
}: WaxEnvelopeProps) {
    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const engineRef = useRef<Engine | null>(null)

    const env = { ...DEFAULT_ENVELOPE, ...envelope }
    const custom = { ...DEFAULT_COLORS, ...colors }
    const preset = look === "custom" ? null : LOOKS[look] || LOOKS.navy
    const pal: Palette = preset
        ? {
              envelope: preset.envelope,
              envelopeShade: preset.envelopeShade,
              linerBg: preset.linerBg,
              linerInk: preset.linerInk,
              paper: preset.paper,
              ink: preset.ink,
              accent: preset.accent,
              script: preset.script,
              muted: preset.muted,
              outsideInk: preset.outsideInk,
              seal: preset.seal,
          }
        : custom
    const pattern: Exclude<Pattern, "auto"> = env.pattern === "auto" ? (preset ? preset.pattern : "sprigs") : env.pattern

    const params: EngineParams = {
        pal,
        pattern,
        ornament: env.ornament,
        border: env.border,
        seal: env.seal,
        sealSize: env.sealSize,
        letter: { ...DEFAULT_LETTER, ...letter },
        heading: resolveFace(headingFont, DEFAULT_HEADING_FONT, "Georgia, serif"),
        names: resolveFace(namesFont, DEFAULT_NAMES_FONT, "cursive"),
        text: resolveFace(textFont, DEFAULT_TEXT_FONT, '"Helvetica Neue", Arial, sans-serif'),
        sealFace: resolveFace(sealFont, DEFAULT_SEAL_FONT, "Georgia, serif"),
        scale,
        place: { ...DEFAULT_PLACEMENT, ...placement },
        opening: { ...DEFAULT_OPENING, ...opening },
        pointer: { ...DEFAULT_POINTER, ...pointer },
        speed,
        adv: { ...DEFAULT_ADVANCED, ...advanced },
    }
    const paramsKey = JSON.stringify(params)
    const latest = useRef(params)
    latest.current = params

    useIsoLayoutEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        if (!root || !canvas) return
        const engine = createEngine(root, canvas, latest.current)
        engineRef.current = engine
        return () => {
            engine.dispose()
            engineRef.current = null
        }
    }, [])

    useEffect(() => {
        engineRef.current?.set(latest.current)
    }, [paramsKey])

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                aspectRatio: `${REF_W} / ${REF_H}`,
                overflow: "hidden",
                background,
                touchAction: "pan-y",
                userSelect: "none",
                WebkitUserSelect: "none",
                WebkitTapHighlightColor: "transparent",
                cursor: "pointer",
                ...style,
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                    opacity: 0,
                    transition: "opacity 0.35s ease",
                    pointerEvents: "none",
                }}
            />
        </div>
    )
}
