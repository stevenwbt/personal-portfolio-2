import { useEffect, useRef, useState } from 'react'
import { SPECIMEN } from '../../data/about-canvas'
import { MONO, MONO_MUTED } from './ui'

/*
  A recording, as a specimen: title, credit, waveform, time.

  With SPECIMEN.src set, the file is decoded once and its real peaks drawn;
  the play head moves with the audio. Without one, the line is flat (that is
  what an unreleased track sounds like from here) and the control is off.
*/

const BARS = 96
const W = 336
const H = 56

async function peaksOf(url) {
  const buf = await (await fetch(url)).arrayBuffer()
  const Ctx = window.AudioContext || window.webkitAudioContext
  const ctx = new Ctx()
  const audio = await ctx.decodeAudioData(buf)
  ctx.close()
  const data = audio.getChannelData(0)
  const size = Math.floor(data.length / BARS)
  const peaks = Array.from({ length: BARS }, (_, i) => {
    let max = 0
    for (let j = i * size; j < (i + 1) * size; j++) max = Math.max(max, Math.abs(data[j]))
    return max
  })
  const top = Math.max(...peaks) || 1
  return { peaks: peaks.map((p) => p / top), duration: audio.duration }
}

const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Specimen() {
  const { src, title, credit } = SPECIMEN
  const [wave, setWave] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [at, setAt] = useState(0)
  const audioRef = useRef(null)

  useEffect(() => {
    if (!src) return
    let live = true
    peaksOf(src)
      .then((w) => live && setWave(w))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [src])

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) a.play()
    else a.pause()
  }

  const progress = wave ? at / wave.duration : 0
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[max(14px,calc(17*var(--k)))] leading-none tracking-[-0.01em] text-[#111]">{title}</p>
        <p className={`${MONO_MUTED} tabular-nums`}>
          {wave ? `${time(at)} / ${time(wave.duration)}` : '0:00 / —'}
        </p>
      </div>
      <div className="mt-[calc(14*var(--k))] flex items-center gap-[calc(12*var(--k))]">
        <button
          type="button"
          data-no-pan
          disabled={!src}
          onClick={toggle}
          aria-label={src ? (playing ? 'Pause' : 'Play') : 'No recording published yet'}
          className="flex size-[calc(34*var(--k))] min-h-[28px] min-w-[28px] shrink-0 items-center justify-center rounded-full border border-[#111] text-[#111] transition-colors duration-150 outline-offset-2 hover:bg-[#111] hover:text-white focus-visible:outline-2 focus-visible:outline-[#111] disabled:border-[#d4d4d4] disabled:text-[#c4c4c4] disabled:hover:bg-transparent"
        >
          <svg aria-hidden="true" viewBox="0 0 12 12" className="size-[42%]">
            {playing ? (
              <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />
            ) : (
              // Optically centred: nudged right by a sixth of its width.
              <path d="M3.4 1.2 10.6 6 3.4 10.8Z" fill="currentColor" />
            )}
          </svg>
        </button>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          data-shape="picture"
          className="block h-[calc(56*var(--k))] min-h-[40px] w-full"
        >
          {wave ? (
            wave.peaks.map((p, i) => {
              const x = (i / BARS) * W + 1
              const h = Math.max(1, p * (H - 6))
              return (
                <rect
                  key={i}
                  x={x}
                  y={(H - h) / 2}
                  width={W / BARS - 1.4}
                  height={h}
                  fill={i / BARS < progress ? '#111' : '#cfcfcf'}
                />
              )
            })
          ) : (
            <path d={`M0 ${H / 2}H${W}`} stroke="#111" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          )}
        </svg>
      </div>
      <p className={`${MONO_MUTED} mt-[calc(12*var(--k))]`}>
        {credit}
        {src ? '' : ' · Not yet released'}
      </p>
      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        />
      )}
      <p className={`${MONO} sr-only`}>Songwriting and music production.</p>
    </div>
  )
}
