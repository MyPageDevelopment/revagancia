import type { BandMember, ShowVideo, TourDate } from './types'

export const tourDates: TourDate[] = [
  {
    id: 'rv-2026-06-21',
    dateIso: '2026-06-21',
    city: 'Buenos Aires',
    venue: 'Niceto Club (mock)',
    ticketsUrl: 'https://example.com/tickets',
  },
  {
    id: 'rv-2026-07-05',
    dateIso: '2026-07-05',
    city: 'La Plata',
    venue: 'Teatro Ópera (mock)',
    ticketsUrl: 'https://example.com/tickets',
  },
  {
    id: 'rv-2026-07-19',
    dateIso: '2026-07-19',
    city: 'Rosario',
    venue: 'Metropolitano (mock)',
    ticketsUrl: 'https://example.com/tickets',
  },
]

export const heroBackgroundImages: string[] = [
  '/images/hero/hero-1.jpg',
  '/images/hero/hero-2.jpg',
  '/images/hero/hero-3.jpg',
  '/images/hero/hero-4.jpg',
  '/images/hero/hero-5.jpg',
  '/images/hero/hero-6.jpg',
  '/images/hero/hero-7.jpg',
]

export const bandMembers: BandMember[] = [
  {
    id: 'cantante',
    name: 'Negroni',
    role: 'Voz Principal',
    photoUrl: '/images/members/cantante.jpg',
    photoPosition: 'center 85%',
    comment: '¡Aguante la Cumbia Fusión Villera loco! Dejamos el alma en la cancha para que la gente cante, salte y baile sin parar.',
    instagramUrl: 'https://www.instagram.com/negroni_rv/',
  },
  {
    id: 'guitarrista1',
    name: 'Tatan',
    role: 'Guitarra',
    photoUrl: '/images/members/guitarrista1.jpg',
    photoPosition: 'center 9%',
    comment: '¡Solo villero con distorsión y sentimiento! Los clásicos reversionados con todo el poder.',
    instagramUrl: 'https://www.instagram.com/tatan.cm/',
  },
  {
    id: 'bajista',
    name: 'Diego',
    role: 'Bajo',
    photoUrl: '/images/members/bajista.jpg',
    photoPosition: 'center 38%',
    comment: '¡Esas frecuencias bajas villeras que te hacen temblar el pecho y mover los pies!',
    instagramUrl: 'https://www.instagram.com/vegamnska/',
  },
  {
    id: 'tecladista',
    name: 'Baby Mocka',
    role: 'Teclado',
    photoUrl: '/images/members/tecladista.jpg',
    photoPosition: 'center 35%',
    comment: 'Locura Máxima',
    instagramUrl: 'https://www.instagram.com/baby.mocka/',
  },
  {
    id: 'timbalero',
    name: 'Enigman',
    role: 'Timbales',
    photoUrl: '/images/members/timbalero.jpg',
    photoPosition: 'center 65%',
    comment: '¡El repique de timbal bien al frente, marcando el pulso y la fiesta de la Cumbia Fusión Villera!',
    instagramUrl: 'https://www.instagram.com/enigman.alejandro.beats/',
  },
  {
    id: 'conguero',
    name: 'Raul Percusiones',
    role: 'Congas y Percusión',
    photoUrl: '/images/members/conguero.jpg',
    photoPosition: 'center 72%',
    comment: '100% NEGRO BATUQUERO Y CUMBIERO',
    instagramUrl: 'https://www.instagram.com/ahumada_r_/',
  },
]

export const showVideos: ShowVideo[] = [
  {
    id: 'yt-short-OWcG6DmOxKY',
    platform: 'youtube',
    label: 'YouTube Short',
    title: 'Revagancia en vivo — YouTube Short',
    url: 'https://www.youtube.com/shorts/OWcG6DmOxKY',
  },
  {
    id: 'ig-reel-DffHzkdhbtx',
    platform: 'instagram',
    label: 'Show en Vivo · Reel',
    title: 'Show en vivo — Revagancia (Instagram Reel 1)',
    url: 'https://www.instagram.com/p/DffHzkdhbtx/',
  },
  {
    id: 'ig-reel-Dfzgs8-BoWl',
    platform: 'instagram',
    label: 'Show en Vivo · Reel',
    title: 'Show en vivo — Revagancia (Instagram Reel 2)',
    url: 'https://www.instagram.com/p/Dfzgs8-BoWl/',
  },
]
