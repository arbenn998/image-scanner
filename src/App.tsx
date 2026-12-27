import { AddPhotos } from "./components/AddPhotos";
import { PageList } from "./components/PageList";
// App is the top component of the whole app.

function App() {
  return (
    <main className="app">
      <h1>Image Scanner</h1>
      <p>Take a photo of a paper, or import one. Up to 5 pages per scan.</p>
      <AddPhotos />
      <PageList />
    </main>
  );
}

export default App;
