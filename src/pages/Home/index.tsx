import Container from '@/components/Container';
import HomeHero from '@/pages/Home/components/HomeHero';
import TopDestinations from '@/pages/Home/components/TopDestinations';
import TopSpots from '@/pages/Home/components/TopSpots';

function Home() {
  return (
    <Container className="flex flex-col gap-3xl pt-xl">
      <HomeHero />
      <TopDestinations />
      <TopSpots />
    </Container>
  );
}

export default Home;
