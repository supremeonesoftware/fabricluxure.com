import HomePage from "./(withHeadFoot)/Home/page";
import Header from "../components/Header";
import Footer from "../components/Footer";
import MobileBottomNav from "../components/MobileBottomNav";
import WhatsAppButton from "../components/WhatsAppButton";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <Header />
      <HomePage />
      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}
