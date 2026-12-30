// Trong bản HTML độc lập, dữ liệu nhị phân nằm trong một khối JSON.
// Khi phát triển, đọc thẳng tệp gốc để có thể thay tài nguyên mà không cần build.
let embedded;
export async function assetBytes(name) {
  const pack = document.getElementById("packed-assets");
  if (pack) {
    embedded ??= JSON.parse(pack.textContent);
    if (!Object.hasOwn(embedded, name))
      throw new Error("Thiếu tài nguyên " + name);
    return Uint8Array.from(atob(embedded[name]), (c) => c.charCodeAt(0)).buffer;
  }
  const response = await fetch(new URL("assets/" + name, document.baseURI));
  if (!response.ok) throw new Error(name + " (HTTP " + response.status + ")");
  return response.arrayBuffer();
}
