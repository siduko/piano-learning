/** Hướng dẫn chuyển bản nhạc PDF sang .mxl bằng Audiveris (ứng dụng không tự đọc được nốt trong PDF). */
export function PdfImportGuide() {
  return (
    <div className="space-y-2">
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          Trên máy tính, cài{" "}
          <a className="underline" href="https://github.com/Audiveris/audiveris/releases/latest" target="_blank" rel="noreferrer">
            Audiveris
          </a>{" "}
          (miễn phí, có bản Windows, macOS, Linux).
        </li>
        <li>
          Mở file PDF: <b>File → Input</b>.
        </li>
        <li>
          Nhận dạng nốt: <b>Book → Transcribe book</b>.
        </li>
        <li>
          Xuất: <b>Book → Export book</b>. File <b>.mxl</b> nằm cạnh file PDF.
        </li>
        <li>
          Nhập file <b>.mxl</b> đó vào đây. Nếu có nhiều file (mỗi chương một file), nhập từng file.
        </li>
      </ol>
      <p>
        Nhận dạng có thể sai nốt hoặc trường độ, nhất là với bản quét mờ hay nghiêng (nên quét khoảng 300 DPI). Hãy xem mẫu và đối chiếu
        với bản PDF trước khi tập.
      </p>
    </div>
  );
}
