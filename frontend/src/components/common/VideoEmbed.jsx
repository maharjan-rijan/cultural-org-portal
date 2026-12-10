import { useState } from 'react'
import Icon from '@/components/ui/Icon'

/** Click-to-load YouTube embed (no third-party requests until played). `videoId` null = placeholder. */
export default function VideoEmbed({ videoId, title }) {
  const [playing, setPlaying] = useState(false)

  if (playing && videoId) {
    return (
      <iframe
        className="aspect-video w-full rounded-2xl"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => videoId && setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl bg-soft"
    >
      {videoId && <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
      <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg">
        <Icon name="play" size={24} className="translate-x-px fill-current" />
      </span>
    </button>
  )
}
