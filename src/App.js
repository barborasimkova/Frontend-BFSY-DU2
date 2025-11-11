import { Routes, Route, Link } from "react-router-dom";
import ShoppingListPage from "./pages/ShoppingListPage";

function Home() {
  return (
    <div style={{ padding: 16 }}>
      <h1>Ticky</h1>
      <p>Demo – klikni na detail seznamu:</p>
      <Link to="/list/1">Otevřít seznam #1</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/list/:id" element={<ShoppingListPage />} />
    </Routes>
  );
}
