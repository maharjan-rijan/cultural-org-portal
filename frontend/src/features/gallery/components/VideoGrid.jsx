import VideoEmbed from '@/components/common/VideoEmbed'

export default function VideoGrid({ videos }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {videos.map((v) => (
        <li key={v.id} className="flex flex-col gap-3">
          <VideoEmbed videoId={v.videoId} title={v.title} />
          <h3 className="font-head text-lg font-bold leading-snug">{v.title}</h3>
        </li>
      ))}
    </ul>
  )
}
