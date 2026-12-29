import screenshot from '../../assets/projects/amader-hatiya.webp'

export default function OfflineFigure() {
  return (
    <figure className="flex flex-col items-center">
      <div className="h-[30rem] w-full overflow-hidden rounded-xl bg-wall px-6 pt-8 lg:h-[36rem]">
        <img
          src={screenshot}
          alt="Amader Hatiya home screen in Bangla: the next launch leaves at 8:50 in the morning, with later trips below"
          width="640"
          height="1385"
          loading="lazy"
          className="mx-auto w-full max-w-[17.5rem] rounded-t-[1.75rem] border-x-[6px] border-t-[6px] border-[#12233f] lg:max-w-[19rem]"
        />
      </div>
      <figcaption className="type-small mt-3 w-full text-ink-soft">The app on a phone with the internet switched off.</figcaption>
    </figure>
  )
}
