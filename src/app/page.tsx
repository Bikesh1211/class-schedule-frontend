import Image from "next/image";
import styles from "./page.module.css";
import ClassCalendar from "@/component/ClassCalendar";

export default function Home() {
  return (
<div className="min-h-screen bg-gray-100">
      <header className="p-4 bg-blue-600 text-white text-xl font-bold">Class Scheduler</header>
      <main className="p-4">
        <ClassCalendar />
      </main>
    </div>
  );
}
