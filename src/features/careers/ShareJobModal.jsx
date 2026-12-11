import ShareModal from '../../common/ShareModal'

const ShareJobModal = ({ job, onClose }) => {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const url = job ? `${origin}/careers/${job._id}` : ''
  const text = job
    ? `We're hiring: ${job.title}${job.location ? ' – ' + job.location : ''} at Quick Consulting Services. Apply here:`
    : ''
  const subtitle = job ? [job.department, job.location].filter(Boolean).join(' · ') : ''
  const emailSubject = job ? `Job opening: ${job.title}` : ''

  return (
    <ShareModal
      open={Boolean(job)}
      title={job?.title || ''}
      subtitle={subtitle}
      url={url}
      text={text}
      emailSubject={emailSubject}
      heading="Share this job"
      onClose={onClose}
    />
  )
}

export default ShareJobModal
