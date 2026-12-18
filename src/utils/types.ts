export interface TourDate {
  id: string
  /** Formato YYYY-MM-DD */
  dateIso: string
  city: string
  venue: string
  ticketsUrl: string
}

export interface BandMember {
  id: string
  name: string
  role: string
  photoUrl?: string
  photoPosition?: string
  comment?: string
  instagramUrl?: string
}

export interface ShowVideo {
  id: string
  platform: 'youtube' | 'instagram'
  label: string
  title: string
  url: string
}
