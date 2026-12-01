import dynamic from 'next/dynamic';
import Hero from '../../../pages/home/Hero';
import Breath from '../../../pages/home/Breath';
import OurPicks from '../../../components/OurPicks';
import FeatureStrip from '../../../pages/home/FeatureStrip';
import Shopbycategory from '../../../pages/home/Shopbycategory'; // first section under the banner, so loaded straight away
const ExclusiveSummerLinens = dynamic(() => import('../../../pages/home/ExclusiveSummerLinens'));
const WhyLinen = dynamic(() => import('../../../pages/home/WhyLinen'));
const WhoWeAre = dynamic(() => import('../../../pages/home/WhoWeAre'));
const CustomersSay = dynamic(() => import('../../../components/CustomersSay'));
const FAQ = dynamic(() => import('../../../pages/home/FAQ'));

// Hidden from the home page for now (code kept). To show one again, uncomment
// its import here and its tag in the JSX below.
// const ShopbyTexturePatterns = dynamic(() => import('../../../pages/home/ShopbyTexturePatterns'));
// const WhereComfortMeets = dynamic(() => import('../../../components/WhereComfortMeets'));   // "Small changes, big difference" banner
// const OurPSC = dynamic(() => import('../../../components/OurPSC'));                         // Our Product / Our Story / Our Community
// const WeBelieve = dynamic(() => import('../../../pages/home/WeBelieve'));                   // "We Believe" founder quote

const HOME_FAQ_COUNT = 5;

function HomePage() {
    return (
        <>
            <Hero />
            <Shopbycategory />
            <OurPicks />
            <FeatureStrip />
            <Breath />
            {/* <ShopbyTexturePatterns /> */}
            {/* <WhereComfortMeets /> */}
            <ExclusiveSummerLinens />
            <WhyLinen />
            <WhoWeAre />
            {/* <OurPSC /> */}
            <CustomersSay />
            {/* <WeBelieve /> */}
            <FAQ limit={HOME_FAQ_COUNT} />
        </>
    )
}

export default HomePage
