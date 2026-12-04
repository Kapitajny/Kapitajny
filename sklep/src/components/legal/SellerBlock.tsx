import { seller } from "@/config/site";
import { OrPending } from "./Pending";

/** Dane sprzedawcy wstawiane do dokumentów – brakujące pola są oznaczone „do uzupełnienia”. */
export function SellerBlock() {
  return (
    <table>
      <tbody>
        <tr>
          <th scope="row">Nazwa firmy</th>
          <td>
            <OrPending value={seller.companyName} label="pełna nazwa firmy" />
          </td>
        </tr>
        <tr>
          <th scope="row">Adres siedziby</th>
          <td>
            <OrPending value={seller.address} label="adres" />
          </td>
        </tr>
        <tr>
          <th scope="row">NIP / REGON</th>
          <td>
            <OrPending value={seller.nip && seller.regon ? `${seller.nip} / ${seller.regon}` : null} label="NIP i REGON" />
          </td>
        </tr>
        <tr>
          <th scope="row">Rejestr</th>
          <td>
            <OrPending value={seller.register} label="CEIDG albo KRS z sądem rejestrowym" />
          </td>
        </tr>
        <tr>
          <th scope="row">E-mail</th>
          <td>
            <OrPending value={seller.email} label="adres e-mail" />
          </td>
        </tr>
        <tr>
          <th scope="row">Telefon</th>
          <td>
            <OrPending value={seller.phone} label="numer telefonu (koszt połączenia wg taryfy operatora)" />
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function SellerEmail() {
  return <OrPending value={seller.email} label="adres e-mail sprzedawcy" />;
}

export function ReturnAddress() {
  return <OrPending value={seller.returnAddress ?? seller.address} label="adres do zwrotów i reklamacji" />;
}
