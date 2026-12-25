export default function ImageCredit({ credit }) {
  return (
    <p className="mt-2 text-xs text-gray-500">
      Kredit gambar: {credit || "belum dicantumkan"}
    </p>
  );
}
