import { Suspense } from "react";
import { STREAMS, getStream, toPublic } from "@/lib/streams";
import { StreamsView } from "@/components/streams/StreamsView";

type SP = Promise<{ showId?: string }>;

async function Streams({ searchParams }: { searchParams: SP }) {
  const { showId } = await searchParams;
  const s = getStream(showId);
  const others = STREAMS.filter((x) => x.id !== s.id).map(toPublic);
  return <StreamsView key={s.id} stream={toPublic(s)} others={others} />;
}

export default function StreamsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="h-screen" />}>
      <Streams searchParams={searchParams} />
    </Suspense>
  );
}
