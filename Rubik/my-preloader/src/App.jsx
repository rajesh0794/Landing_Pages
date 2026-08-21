import RubiksCubePreloader from './RubiksCubePreloader'

export default function App() {
  return (
    <RubiksCubePreloader
      speed={1.5}
      loop={true}
      autoplay={true}
      showControls={true}
      label="Loading…"
      src="/rubiks-cube.lottie"
    />
  )
}

