import { useMemo, useState } from "react";
import {
  Calendar,
  dayjsLocalizer,
  type EventProps,
  type ToolbarProps,
  type View,
} from "react-big-calendar";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import isBetween from "dayjs/plugin/isBetween";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import localeData from "dayjs/plugin/localeData";
import localizedFormat from "dayjs/plugin/localizedFormat";
import minMax from "dayjs/plugin/minMax";
import utc from "dayjs/plugin/utc";
import weekday from "dayjs/plugin/weekday";

dayjs.extend(isBetween);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(localeData);
dayjs.extend(localizedFormat);
dayjs.extend(minMax);
dayjs.extend(utc);
dayjs.extend(weekday);
dayjs.locale("zh-cn");

const localizer = dayjsLocalizer(dayjs);

type CalEventType = "blog" | "journal" | "library";

export type CalEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: CalEventType;
  url?: string;
  excerpt?: string;
  meta?: string;
  mood?: string;
};

type Props = {
  events?: CalEvent[];
};

const TYPE_META: Record<
  CalEventType,
  { label: string; shortLabel: string; tone: string }
> = {
  blog: { label: "笔记", shortLabel: "笔", tone: "ink" },
  journal: { label: "手帐", shortLabel: "帐", tone: "rose" },
  library: { label: "书/影/音", shortLabel: "影", tone: "sage" },
};

const VIEW_LABELS: Record<View, string> = {
  month: "月",
  week: "周",
  agenda: "列表",
  day: "日",
  work_week: "工作周",
};

function sortByDate(a: CalEvent, b: CalEvent) {
  return a.start.getTime() - b.start.getTime();
}

function CalendarToolbar({
  label,
  onNavigate,
  onView,
  view,
  density,
  setDensity,
}: ToolbarProps<CalEvent, object> & {
  density: "comfortable" | "compact";
  setDensity: (density: "comfortable" | "compact") => void;
}) {
  return (
    <div className="planner-toolbar">
      <div className="planner-toolbar__group">
        <button type="button" onClick={() => onNavigate("TODAY")}>
          今天
        </button>
        <button type="button" onClick={() => onNavigate("PREV")}>
          上一页
        </button>
        <button type="button" onClick={() => onNavigate("NEXT")}>
          下一页
        </button>
      </div>

      <div className="planner-toolbar__label">{label}</div>

      <div className="planner-toolbar__group planner-toolbar__group--right">
        {(["month", "week", "agenda"] as View[]).map(item => (
          <button
            key={item}
            type="button"
            className={view === item ? "is-active" : ""}
            onClick={() => onView(item)}
          >
            {VIEW_LABELS[item]}
          </button>
        ))}

        {view === "month" && (
          <div className="planner-toolbar__density">
            <button
              type="button"
              className={density === "comfortable" ? "is-active" : ""}
              onClick={() => setDensity("comfortable")}
            >
              展开
            </button>
            <button
              type="button"
              className={density === "compact" ? "is-active" : ""}
              onClick={() => setDensity("compact")}
            >
              紧凑
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarEvent({
  event,
  compact,
}: EventProps<CalEvent> & { compact: boolean }) {
  const meta = TYPE_META[event.type];

  return (
    <div className={`planner-event-card planner-event-card--${meta.tone}`}>
      <span className="planner-event-card__dot"></span>
      <span className="planner-event-card__text">
        {compact ? meta.shortLabel : event.title}
      </span>
    </div>
  );
}

export default function PlannerCalendar({ events = [] }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState<View>("month");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [density, setDensity] = useState<"comfortable" | "compact">(
    "comfortable"
  );
  const [enabledTypes, setEnabledTypes] = useState<CalEventType[]>([
    "blog",
    "journal",
    "library",
  ]);

  const filteredEvents = useMemo(
    () =>
      events
        .filter(event => enabledTypes.includes(event.type))
        .sort(sortByDate),
    [enabledTypes, events]
  );

  const countsByDate = useMemo(() => {
    return filteredEvents.reduce<Record<string, number>>((acc, event) => {
      const key = dayjs(event.start).format("YYYY-MM-DD");
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }, [filteredEvents]);

  const monthSummary = useMemo(() => {
    const monthEvents = filteredEvents.filter(event =>
      dayjs(event.start).isSame(currentDate, "month")
    );

    const activeDays = new Set(
      monthEvents.map(event => dayjs(event.start).format("YYYY-MM-DD"))
    ).size;

    return {
      total: monthEvents.length,
      activeDays,
      blog: monthEvents.filter(event => event.type === "blog").length,
      journal: monthEvents.filter(event => event.type === "journal").length,
      library: monthEvents.filter(event => event.type === "library").length,
    };
  }, [currentDate, filteredEvents]);

  const selectedDayEvents = useMemo(
    () =>
      filteredEvents.filter(event =>
        dayjs(event.start).isSame(selectedDate, "day")
      ),
    [filteredEvents, selectedDate]
  );

  const upcomingEvents = useMemo(() => {
    const startOfToday = dayjs().startOf("day");
    return filteredEvents
      .filter(event => dayjs(event.end).isSameOrAfter(startOfToday))
      .slice(0, 6);
  }, [filteredEvents]);

  const emptyState =
    enabledTypes.length === 0
      ? "你把所有类型都关掉了。重新打开一个筛选项就会显示内容。"
      : "这一天还没有公开记录。";

  const selectedDateLabel = dayjs(selectedDate).format("M月D日 dddd");

  const toggleType = (type: CalEventType) => {
    setEnabledTypes(current =>
      current.includes(type)
        ? current.filter(item => item !== type)
        : [...current, type]
    );
  };

  const compact = currentView === "month" && density === "compact";

  return (
    <div className={`planner-shell planner-shell--${density}`}>
      <aside className="planner-aside">
        <section className="planner-panel planner-panel--selected">
          <p className="planner-panel__eyebrow">当日详情</p>
          <h2>{selectedDateLabel}</h2>
          <p className="planner-panel__intro">
            点击某一天或某个事件，右侧会同步显示当天的公开内容。
          </p>

          {selectedDayEvents.length > 0 ? (
            <div className="planner-detail-list">
              {selectedDayEvents.map(event => (
                <article key={event.id} className="planner-detail-card">
                  <div className="planner-detail-card__head">
                    <span
                      className={`planner-tag planner-tag--${TYPE_META[event.type].tone}`}
                    >
                      {TYPE_META[event.type].label}
                    </span>
                    {event.mood && (
                      <span className="planner-detail-card__mood">
                        {event.mood}
                      </span>
                    )}
                  </div>

                  <h3>{event.title}</h3>
                  {event.excerpt && <p>{event.excerpt}</p>}

                  <div className="planner-detail-card__footer">
                    <span>{event.meta || "时间轴条目"}</span>
                    {event.url && (
                      <a href={event.url} className="planner-inline-link">
                        查看
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="planner-empty">{emptyState}</p>
          )}
        </section>

        <section className="planner-panel">
          <p className="planner-panel__eyebrow">筛选</p>
          <div className="planner-filter-list">
            {(["blog", "journal", "library"] as CalEventType[]).map(type => (
              <button
                key={type}
                type="button"
                className={`planner-filter ${enabledTypes.includes(type) ? "is-active" : ""}`}
                onClick={() => toggleType(type)}
              >
                <span
                  className={`planner-filter__dot planner-filter__dot--${TYPE_META[type].tone}`}
                ></span>
                {TYPE_META[type].label}
              </button>
            ))}
          </div>
        </section>

        <section className="planner-panel">
          <p className="planner-panel__eyebrow">本月概览</p>
          <div className="planner-summary-grid">
            <article>
              <span>本月条目</span>
              <strong>{monthSummary.total}</strong>
            </article>
            <article>
              <span>活跃日期</span>
              <strong>{monthSummary.activeDays}</strong>
            </article>
            <article>
              <span>笔记</span>
              <strong>{monthSummary.blog}</strong>
            </article>
            <article>
              <span>手帐 / 书影音</span>
              <strong>{monthSummary.journal + monthSummary.library}</strong>
            </article>
          </div>
        </section>

        <section className="planner-panel">
          <p className="planner-panel__eyebrow">接下来</p>
          <div className="planner-upcoming-list">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <article key={event.id} className="planner-upcoming-item">
                  <span
                    className={`planner-tag planner-tag--${TYPE_META[event.type].tone}`}
                  >
                    {TYPE_META[event.type].label}
                  </span>
                  <h3>{event.title}</h3>
                  <p>{dayjs(event.start).format("M月D日")}</p>
                </article>
              ))
            ) : (
              <p className="planner-empty">接下来暂时没有新的公开条目。</p>
            )}
          </div>
        </section>
      </aside>

      <div className="planner-main">
        <div className="planner-surface">
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            date={currentDate}
            onNavigate={date => setCurrentDate(date)}
            view={currentView}
            onView={view => setCurrentView(view)}
            views={["month", "week", "agenda"]}
            startAccessor="start"
            endAccessor="end"
            selectable
            popup
            onSelectSlot={({ start }) => setSelectedDate(start)}
            onSelectEvent={event => setSelectedDate(event.start)}
            dayPropGetter={date => {
              if (dayjs(date).isSame(selectedDate, "day")) {
                return { className: "planner-selected-day" };
              }
              return {};
            }}
            eventPropGetter={event => ({
              className: `planner-event planner-event--${TYPE_META[event.type].tone}`,
            })}
            components={{
              toolbar: props => (
                <CalendarToolbar
                  {...props}
                  density={density}
                  setDensity={setDensity}
                />
              ),
              event: props => <CalendarEvent {...props} compact={compact} />,
              month: {
                dateHeader: ({ date, label }) => {
                  const count =
                    countsByDate[dayjs(date).format("YYYY-MM-DD")] ?? 0;

                  return (
                    <div className="planner-date-header">
                      <span>{label}</span>
                      {count > 0 && <em>{count}</em>}
                    </div>
                  );
                },
              },
            }}
            style={{ minHeight: 760 }}
            messages={{
              today: "今天",
              previous: "上一页",
              next: "下一页",
              month: "月",
              week: "周",
              agenda: "列表",
              showMore: (count: number) => `+${count}`,
              noEventsInRange: "这个时间范围内没有条目",
              date: "日期",
              time: "时间",
              event: "内容",
            }}
          />
        </div>
      </div>
    </div>
  );
}
