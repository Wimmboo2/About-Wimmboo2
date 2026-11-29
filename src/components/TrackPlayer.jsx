import { useEffect, useRef, useState } from 'react'

const TRACK_SRC = '/11.%20Memories%20Of%20You%20-Reload-.mp3'
const TITLE = 'Memories Of You -Reload-'

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const whole = Math.floor(seconds)
  const minutes = Math.floor(whole / 60)
  const remain = whole % 60
  return `${minutes}:${String(remain).padStart(2, '0')}`
}

function IconPrev() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M6 5h2.2v14H6V5zm12 0v14L9.2 12 18 5z" />
    </svg>
  )
}

function IconNext() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M16 5h2.2v14H16V5zM6 5l8.8 7L6 19V5z" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M8 5.2v13.6L19 12 8 5.2z" />
    </svg>
  )
}

function IconPause() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M6 5h4.2v14H6V5zm7.8 0H18v14h-4.2V5z" />
    </svg>
  )
}

// Tries to play on load. If the browser blocks it, the play icon stays visible.
export default function TrackPlayer() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const audio = audioRef.current
    let cancel = false
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onTime = () => setTime(audio.currentTime || 0)
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onEnded = () => {
      setPlaying(false)
      setTime(Number.isFinite(audio.duration) ? audio.duration : 0)
    }
    const start = () => {
      if (cancel || !audio.paused) return
      audio.play().catch(() => {
        if (!cancel) setPlaying(false)
      })
    }
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('durationchange', onMeta)
    audio.addEventListener('canplay', start)
    audio.addEventListener('ended', onEnded)
    start()

    return () => {
      cancel = true
      audio.pause()
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('durationchange', onMeta)
      audio.removeEventListener('canplay', start)
      audio.removeEventListener('ended', onEnded)
    }
  }, [])

  const seek = (seconds) => {
    const audio = audioRef.current
    const max = Number.isFinite(audio.duration) ? audio.duration : 0
    const next = Math.min(Math.max(0, seconds), max || 0)
    audio.currentTime = next
    setTime(next)
  }

  const toggle = () => {
    const audio = audioRef.current
    if (audio.paused) audio.play().catch(() => setPlaying(false))
    else audio.pause()
  }

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0

  return (
    <div className="track-player">
      <img className="track-player__art" src="/music/cover.jpg" alt="" />
      <div className="track-player__main">
        <p className="track-player__title">{TITLE}</p>
        <div className="track-player__scrub">
          <span className="track-player__time">{formatTime(time)}</span>
          <input
            className="track-player__range"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={duration ? Math.min(time, duration) : 0}
            aria-label="Playback position"
            style={{ '--p': `${progress}%` }}
            onChange={(event) => seek(Number(event.target.value))}
          />
          <span className="track-player__time track-player__time--end">{formatTime(duration)}</span>
        </div>
      </div>
      <div className="track-player__controls">
        <button type="button" className="track-player__btn" aria-label="Previous" onClick={() => seek(0)}>
          <IconPrev />
        </button>
        <button
          type="button"
          className="track-player__btn track-player__btn--play"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={toggle}
        >
          {playing ? <IconPause /> : <IconPlay />}
        </button>
        <button type="button" className="track-player__btn" aria-label="Next" onClick={() => seek(0)}>
          <IconNext />
        </button>
      </div>
      <audio ref={audioRef} className="track-player__audio" src={TRACK_SRC} preload="auto" autoPlay />
    </div>
  )
}
