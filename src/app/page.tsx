import { ProductivityApp } from "@/components/ProductivityApp";
import { getSnapshot } from "@/lib/store";

export default function HomePage() {
  const initialSnapshot = getSnapshot();
  return <ProductivityApp initialSnapshot={initialSnapshot} />;
}
