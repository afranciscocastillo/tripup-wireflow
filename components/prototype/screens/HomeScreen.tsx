import { StatusBar } from "../StatusBar";
import { TopNav } from "../TopNav";
import { SearchInput } from "../SearchInput";
import { TabBar } from "../TabBar";
import { SectionHeading } from "../SectionHeading";
import { ProtoLink } from "../ProtoLink";
import { FloatingActionButton } from "../FloatingActionButton";
import { useProtoRouter } from "@/lib/protoRouter";

function DateRow({ date }: { date: string }) {
  return (
    <div className="flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/prototype/icons/calendar.svg" alt="" className="w-4 h-4 shrink-0" />
      <p
        className="text-content-medium whitespace-nowrap"
        style={{
          fontFamily: "var(--font-manrope)",
          fontWeight: 400,
          fontSize: 12,
          lineHeight: "16px",
          letterSpacing: "-0.24px",
        }}
      >
        {date}
      </p>
    </div>
  );
}

/** "Ongoing" card variant — no border on the info panel, softer drop-shadow. */
function OngoingCard({ title, date, image }: { title: string; date: string; image?: string }) {
  return (
    <div
      className="w-[328px] flex flex-col items-start"
      style={{ filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.04)) drop-shadow(0px 2px 6px rgba(0,0,0,0.04))" }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="w-[328px] h-[152px] shrink-0 rounded-t-[20px] object-cover"
        />
      ) : (
        <div className="w-[328px] h-[152px] shrink-0 rounded-t-[20px]" style={{ background: "#d0d0d2" }} />
      )}
      <div className="w-[328px] flex flex-col items-start gap-2 bg-background rounded-b-[20px] px-4 pt-4 pb-[18px]">
        <p
          className="text-content-high w-full"
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 500,
            fontSize: 16,
            lineHeight: "24px",
            letterSpacing: "-0.16px",
          }}
        >
          {title}
        </p>
        <DateRow date={date} />
      </div>
    </div>
  );
}

/** "Past" card variant — bordered info panel, stronger box-shadow. */
function PastCard({ title, date }: { title: string; date: string }) {
  return (
    <div
      className="w-[328px] flex flex-col items-start overflow-hidden rounded-[20px] bg-background"
      style={{ boxShadow: "0px 1px 2px 0px rgba(0,0,0,0.04), 0px 2px 12px 0px rgba(0,0,0,0.04)" }}
    >
      <div className="w-[328px] h-[152px] shrink-0" style={{ background: "#d0d0d2" }} />
      <div
        className="w-[328px] flex flex-col items-start gap-2 border px-4 pt-4 pb-[18px]"
        style={{ borderColor: "rgba(1,0,31,0.1)" }}
      >
        <p
          className="text-content-high w-full"
          style={{
            fontFamily: "var(--font-manrope)",
            fontWeight: 500,
            fontSize: 16,
            lineHeight: "24px",
            letterSpacing: "-0.16px",
          }}
        >
          {title}
        </p>
        <DateRow date={date} />
      </div>
    </div>
  );
}

export function HomeScreen() {
  const { groupName, groupCoverPhoto } = useProtoRouter();

  return (
    <div className="flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <TopNav variant="logo" />
      <div className="flex flex-col items-center p-4 w-[360px]">
        <SearchInput placeholder="Search your travell" />
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 p-4 w-[360px]">
        <div className="flex flex-col items-start gap-3 w-[328px]">
          <SectionHeading label="Ongoing" />
          <ProtoLink href="/lisboa" className="w-full">
            <OngoingCard title={groupName} date="7–9 September 2026" image={groupCoverPhoto} />
          </ProtoLink>
        </div>
        <div className="flex flex-col items-start gap-3 w-[328px]">
          <SectionHeading label="Past" />
          <PastCard title="The Family in paris" date="7–9 September 2026" />
          <PastCard title="The Family in paris" date="7–9 September 2026" />
        </div>
        {/* Reserves space for the absolutely-positioned Tab Bar so the last
            card isn't hidden behind it when scrolled to the bottom — without
            breaking the symmetric top/bottom padding above. */}
        <div className="shrink-0 w-full" style={{ height: 56 }} aria-hidden="true" />
      </div>
      {/* 56 (Tab Bar height) + 16 (the same gap Lisboa's own tab-bar-less "+" now uses) — keeps this
          screen's button floating clear of the Tab Bar below it. */}
      <FloatingActionButton bottom={72} />
      <TabBar active="travells" />
    </div>
  );
}
