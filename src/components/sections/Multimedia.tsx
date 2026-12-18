import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  FaArrowUpRightFromSquare,
  FaChevronLeft,
  FaChevronRight,
  FaInstagram,
  FaPlay,
  FaSpotify,
  FaYoutube,
} from 'react-icons/fa6'
import { fadeUp } from '../../utils/motion'
import { showVideos } from '../../utils/mockData'
import { SOCIAL_URLS, SPOTIFY_LATEST_SINGLE_URL } from '../../utils/links'

interface SpotifyPlaybackEvent {
  data: {
    isPaused: boolean
  }
}

interface SpotifyEmbedController {
  pause: () => void
  addListener: (event: string, cb: (e: SpotifyPlaybackEvent) => void) => void
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void
}

interface YouTubePlayer {
  pauseVideo: () => void
  getPlayerState: () => number
}

interface YouTubeNamespace {
  Player: new (
    elementId: string,
    options: { events: { onStateChange: (event: { data: number }) => void } }
  ) => YouTubePlayer
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void
    onSpotifyIframeApiReady: (IFrameAPI: SpotifyIFrameAPI) => void
    spotifyEmbedController: SpotifyEmbedController
    SpotifyIFrameAPI: SpotifyIFrameAPI
    onSpotifyAPIReadyCallbacks: Array<(IFrameAPI: SpotifyIFrameAPI) => void>
    YT: YouTubeNamespace
  }
}

function getInstagramEmbedUrl(url: string): string {
  const match = url.match(/instagram\.com\/(p|reel|tv)\/([^/?#]+)/i)
  if (!match) return url
  return `https://www.instagram.com/${match[1]}/${match[2]}/embed/`
}

function getYouTubeEmbedUrl(url: string): string {
  const match = url.match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?v=)|youtu\.be\/)([^/?&#]+)/i
  )
  if (!match) return url
  return `https://www.youtube.com/embed/${match[1]}?enablejsapi=1`
}

export default function Multimedia() {
  const reduceMotion = useReducedMotion()
  const youtubePlayerRef = useRef<YouTubePlayer | null>(null)
  const spotifyControllerRef = useRef<SpotifyEmbedController | null>(null)
  const carouselRef = useRef<HTMLDivElement>(null)

  const initialIndex = showVideos.length >= 3 ? 1 : 0
  const [activeIndex, setActiveIndex] = useState(initialIndex)

  const pauseYouTubeIfPlaying = useCallback(() => {
    if (
      youtubePlayerRef.current &&
      typeof youtubePlayerRef.current.pauseVideo === 'function'
    ) {
      try {
        if (youtubePlayerRef.current.getPlayerState() === 1) {
          youtubePlayerRef.current.pauseVideo()
        }
      } catch (err) {
        console.error('Error al pausar reproductor de YouTube:', err)
      }
    }
  }, [])

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const container = carouselRef.current
      if (!container) return
      const cards = container.children
      if (!cards || cards.length === 0) return

      const clampedIndex = (index + showVideos.length) % showVideos.length
      const targetCard = cards[clampedIndex] as HTMLElement
      if (!targetCard) return

      const scrollPosition =
        targetCard.offsetLeft - (container.clientWidth - targetCard.clientWidth) / 2
      container.scrollTo({
        left: Math.max(0, scrollPosition),
        behavior,
      })
      setActiveIndex(clampedIndex)

      if (showVideos[clampedIndex]?.platform !== 'youtube') {
        pauseYouTubeIfPlaying()
      }
    },
    [pauseYouTubeIfPlaying]
  )

  // Posicionar inicialmente en el video central para mostrar las tarjetas vecinas
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollToIndex(initialIndex, 'instant')
    })
    return () => cancelAnimationFrame(frame)
  }, [initialIndex, scrollToIndex])

  // Detectar tarjeta activa al deslizar manualmente (touch / trackpad)
  useEffect(() => {
    const container = carouselRef.current
    if (!container) return

    const handleScroll = () => {
      const cards = container.children
      if (!cards || cards.length === 0) return

      const center = container.scrollLeft + container.clientWidth / 2
      let closestIndex = 0
      let minDistance = Infinity

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i] as HTMLElement
        const cardCenter = card.offsetLeft + card.clientWidth / 2
        const distance = Math.abs(center - cardCenter)
        if (distance < minDistance) {
          minDistance = distance
          closestIndex = i
        }
      }

      setActiveIndex(closestIndex)
    }

    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  // Sincronización de reproductores Spotify <-> YouTube
  useEffect(() => {
    const initializeSpotify = (IFrameAPI: SpotifyIFrameAPI) => {
      const element = document.getElementById('spotify-player-container')
      if (!element) return

      const options = {
        uri: 'spotify:track:7kQDBfIEYEG0dV5GSoPv4J',
        width: '100%',
        height: '352',
      }

      IFrameAPI.createController(element, options, (EmbedController) => {
        spotifyControllerRef.current = EmbedController
        window.spotifyEmbedController = EmbedController

        EmbedController.addListener('playback_update', (e) => {
          const isPlaying = !e.data.isPaused
          if (isPlaying) {
            pauseYouTubeIfPlaying()
          }
        })
      })
    }

    if (window.SpotifyIFrameAPI) {
      initializeSpotify(window.SpotifyIFrameAPI)
    } else {
      if (!window.onSpotifyAPIReadyCallbacks) {
        window.onSpotifyAPIReadyCallbacks = []
      }
      window.onSpotifyAPIReadyCallbacks.push(initializeSpotify)
    }

    window.onYouTubeIframeAPIReady = () => {
      const iframe = document.getElementById('youtube-short-iframe')
      if (!iframe) return

      youtubePlayerRef.current = new window.YT.Player('youtube-short-iframe', {
        events: {
          onStateChange: (event) => {
            if (event.data === 1) {
              if (spotifyControllerRef.current) {
                try {
                  spotifyControllerRef.current.pause()
                } catch (err) {
                  console.error('Error al pausar reproductor de Spotify:', err)
                }
              }
            }
          },
        },
      })
    }

    if (window.YT && window.YT.Player) {
      window.onYouTubeIframeAPIReady()
    } else if (
      !document.querySelector('script[src="https://www.youtube.com/iframe_api"]')
    ) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      document.body.appendChild(script)
    }

    return () => {
      if (window.onSpotifyAPIReadyCallbacks) {
        window.onSpotifyAPIReadyCallbacks = window.onSpotifyAPIReadyCallbacks.filter(
          (cb) => cb !== initializeSpotify
        )
      }
    }
  }, [pauseYouTubeIfPlaying])

  const activeShow = showVideos[activeIndex] ?? showVideos[0]

  return (
    <motion.section
      id="musica-y-videos"
      variants={fadeUp}
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'show'}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="relative overflow-hidden border-t border-white/10 py-16 sm:py-20"
    >
      {/* Luces ambientales coherentes con Hero, Artistas y Contacto */}
      <div className="pointer-events-none absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-fuchsia-600/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/6 h-80 w-80 rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-3 sm:px-4">
        {/* Cabecera de sección */}
        <header className="mb-10 max-w-2xl px-1 sm:px-0">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-fuchsia-400">
            En Vivo y Grabaciones
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Nuestros{' '}
            <span className="bg-gradient-to-r from-fuchsia-400 via-amber-300 to-lime-400 bg-clip-text text-transparent">
              Shows y Música
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
            Desliza por nuestros registros en vivo en Instagram y YouTube, y escucha nuestro último lanzamiento oficial de Cumbia Fusión Villera.
          </p>
        </header>

        {/* Escenario asimétrico 12 columnas: Carrusel de Shows (7) + Spotify (5) */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Bloque principal: Carrusel interactivo de Shows en Vivo */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/60 py-5 backdrop-blur-xl shadow-2xl sm:p-6 lg:col-span-7">
            {/* Cabecera del carrusel con controles */}
            <div className="mb-5 flex items-center justify-between gap-3 px-4 sm:px-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-500/35 bg-fuchsia-950/40 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-fuchsia-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-fuchsia-400" />
                </span>
                <span>Shows en Vivo</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="mr-1 font-mono text-xs font-bold text-neutral-400">
                  {activeIndex + 1} / {showVideos.length}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToIndex(activeIndex - 1)}
                  aria-label="Show anterior"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-neutral-950/90 text-white transition-all duration-300 hover:scale-105 hover:border-fuchsia-400 hover:bg-fuchsia-500/20 active:scale-95"
                >
                  <FaChevronLeft className="text-xs" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToIndex(activeIndex + 1)}
                  aria-label="Show siguiente"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-neutral-950/90 text-white transition-all duration-300 hover:scale-105 hover:border-fuchsia-400 hover:bg-fuchsia-500/20 active:scale-95"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>
            </div>

            {/* Riel del carrusel con foco central y tarjetas vecinas visibles */}
            <div className="relative">
              {/* Degradados laterales sutiles en desktop para dar profundidad */}
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-neutral-950/80 to-transparent sm:block" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-12 bg-gradient-to-l from-neutral-950/80 to-transparent sm:block" />

              <div
                ref={carouselRef}
                className="flex snap-x snap-mandatory flex-nowrap items-center gap-4 overflow-x-auto py-2 scroll-smooth sm:gap-5 [&::-webkit-scrollbar]:hidden"
                style={{
                  paddingLeft: 'max(12px, calc(50% - 170px))',
                  paddingRight: 'max(12px, calc(50% - 170px))',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {showVideos.map((video, idx) => {
                  const isActive = idx === activeIndex
                  const isInstagram = video.platform === 'instagram'

                  return (
                    <div
                      key={video.id}
                      className={`relative w-[332px] sm:w-[348px] flex-shrink-0 snap-center overflow-hidden rounded-2xl border bg-neutral-950 transition-all duration-500 ${
                        isActive
                          ? 'scale-100 border-fuchsia-500/50 opacity-100 shadow-[0_14px_40px_rgba(217,70,239,0.22)]'
                          : 'scale-[0.92] border-white/10 opacity-45 hover:opacity-75'
                      }`}
                    >
                      {/* Barra superior de la tarjeta */}
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-neutral-950/95 px-3.5 py-2.5">
                        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-200">
                          {isInstagram ? (
                            <FaInstagram className="text-sm text-fuchsia-400" />
                          ) : (
                            <FaYoutube className="text-sm text-red-400" />
                          )}
                          <span>{video.label}</span>
                        </p>
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-fuchsia-300 transition-colors hover:text-fuchsia-200"
                        >
                          <span>{isInstagram ? 'Ver en IG' : 'Ver en YT'}</span>
                          <FaArrowUpRightFromSquare className="text-[9px]" />
                        </a>
                      </div>

                      {/* Marco uniforme 4:5 sin bordes blancos */}
                      <div className="relative w-full overflow-hidden bg-black pb-[calc(125%-3px)]">
                        {isInstagram ? (
                          <iframe
                            title={video.title}
                            src={getInstagramEmbedUrl(video.url)}
                            scrolling="no"
                            className="absolute -top-[55px] -left-[1px] h-[calc(100%+260px)] w-[calc(100%+2px)] overflow-hidden border-0"
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                          />
                        ) : (
                          <iframe
                            id="youtube-short-iframe"
                            title={video.title}
                            src={getYouTubeEmbedUrl(video.url)}
                            className="absolute inset-0 h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                          />
                        )}
                      </div>

                      {/* Capa clickeable en tarjetas inactivas para traerlas al centro */}
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => scrollToIndex(idx)}
                          aria-label={`Centrar ${video.title}`}
                          className="group/overlay absolute inset-0 z-20 flex cursor-pointer items-center justify-center bg-neutral-950/30 transition-colors hover:bg-neutral-950/10"
                        >
                          <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/50 bg-neutral-950/85 px-4 py-2 text-xs font-bold text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 group-hover/overlay:scale-105 group-hover/overlay:opacity-100">
                            <FaPlay className="text-[10px] text-fuchsia-400" />
                            <span>Ver show</span>
                          </span>
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Indicadores inferiores del carrusel */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-0">
              <div className="flex items-center gap-2">
                {showVideos.map((video, idx) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Ir a ${video.title}`}
                    className={`h-2.5 cursor-pointer rounded-full transition-all duration-500 ${
                      activeIndex === idx
                        ? 'w-9 bg-gradient-to-r from-fuchsia-400 to-amber-300 shadow-[0_0_12px_rgba(217,70,239,0.7)]'
                        : 'w-2.5 bg-white/20 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>

              <span className="text-xs font-medium text-neutral-400">
                {activeShow.label}
              </span>
            </div>
          </div>

          {/* Bloque lateral: Último Lanzamiento en Spotify + Accesos a más shows */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="relative flex flex-grow flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-neutral-900/90 via-neutral-950/95 to-neutral-900/90 p-5 backdrop-blur-xl shadow-[0_0_45px_rgba(16,185,129,0.1)] sm:p-6">
              <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-emerald-500/15 blur-3xl" />

              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/40 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    <FaSpotify className="text-sm text-emerald-400" />
                    <span>Último Lanzamiento</span>
                  </div>
                  <a
                    href={SPOTIFY_LATEST_SINGLE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
                  >
                    <span>Abrir</span>
                    <FaArrowUpRightFromSquare className="text-[10px]" />
                  </a>
                </div>

                <h3 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  Escúchanos en Spotify
                </h3>
                <p className="mt-1 mb-5 text-xs leading-relaxed text-neutral-400 sm:text-sm">
                  Dale play a nuestro tema oficial y siente el pulso de la Cumbia Fusión Villera.
                </p>

                <div
                  id="spotify-player-container"
                  className="h-[352px] w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/60"
                />
              </div>

              {/* Accesos rápidos a más shows en redes */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                  ¿Más registros en vivo?
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={SOCIAL_URLS.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-fuchsia-500/35 bg-fuchsia-500/10 px-3 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:border-fuchsia-400 hover:bg-fuchsia-500/20 hover:shadow-[0_0_20px_rgba(217,70,239,0.3)]"
                  >
                    <FaInstagram className="text-sm text-fuchsia-400" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={SOCIAL_URLS.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:border-red-400 hover:bg-red-500/20 hover:shadow-[0_0_20px_rgba(239,68,68,0.25)]"
                  >
                    <FaYoutube className="text-sm text-red-400" />
                    <span>YouTube</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
