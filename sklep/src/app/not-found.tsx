import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap max-w-3xl pb-28 pt-20 lg:pt-28">
      <p className="text-muted">Błąd 404</p>
      <h1 className="t-h1 mt-3">Nie ma takiej strony</h1>
      <p className="t-lead mt-5 text-muted">Adres mógł się zmienić albo zawiera literówkę. W sklepie znajdziesz oba nasze produkty.</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/sklep" className="btn btn-primary">
          Przejdź do sklepu
        </Link>
        <Link href="/" className="btn btn-outline">
          Strona główna
        </Link>
      </div>
    </div>
  );
}
