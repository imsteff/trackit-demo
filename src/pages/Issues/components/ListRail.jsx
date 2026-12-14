import Tooltip from '../../../components/common/Tooltip';

export default function ListRail({ onExpand }) {
  return (
    <div className="shrink-0 w-[42px] bg-surface border-r border-line rounded-tl-[14px] flex flex-col items-center pt-[13px]">
      <Tooltip label="Show ticket list" placement="right">
        <button
          type="button"
          onClick={onExpand}
          aria-label="Show ticket list"
          className="inline-flex items-center justify-center w-[30px] h-[30px] text-subtle hover:text-brand transition-colors"
        >
          <i className="ti ti-chevrons-right text-[19px]" />
        </button>
      </Tooltip>
    </div>
  );
}
