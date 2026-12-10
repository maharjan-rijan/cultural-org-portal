import { Navigate, useParams } from 'react-router-dom'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import CommitteeTabs from '@/features/committee/components/CommitteeTabs'
import CentralView from '@/features/committee/CentralView'
import UnitListView from '@/features/committee/UnitListView'
import { district, levelByKey, local, provincial } from '@/features/committee/committeeData'

/** Route: /committee/:level   (central | provincial | district | local) */
export default function CommitteeLevelPage() {
  const { level } = useParams()
  const info = levelByKey[level]
  if (!info) return <Navigate to="/committee" replace />

  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Committee', to: '/committee' }, { label: info.title }]

  return (
    <>
      <SeoHead title={info.title} description={info.blurb} />
      <PageHeader title={info.title} native={info.native} subtitle={info.blurb} crumbs={crumbs} />

      <Section innerClassName="flex flex-col gap-10">
        <CommitteeTabs />

        {level === 'central' && <CentralView />}
        {level === 'provincial' && <UnitListView units={provincial} searchLabel="Search provincial committees" />}
        {level === 'district' && <UnitListView units={district} searchLabel="Search district committees" />}
        {level === 'local' && <UnitListView units={local} searchLabel="Search local committees" showType />}
      </Section>
    </>
  )
}
