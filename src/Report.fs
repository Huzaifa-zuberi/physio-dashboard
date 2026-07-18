namespace Physio

/// Browser plumbing: file downloads, clipboard, JSON and localStorage.
module Report =
    open Fable.Core
    open Browser.Dom

    [<Emit("new Blob([$0], { type: $1 })")>]
    let private makeBlob (content: string) (mime: string) : obj = jsNative

    [<Emit("URL.createObjectURL($0)")>]
    let private objectUrl (blob: obj) : string = jsNative

    [<Emit("JSON.stringify($0, null, 2)")>]
    let toPrettyJson (o: obj) : string = jsNative

    [<Emit("JSON.stringify($0)")>]
    let toJson (o: obj) : string = jsNative

    [<Emit("JSON.parse($0)")>]
    let parseJson (s: string) : obj = jsNative

    [<Emit("localStorage.getItem($0)")>]
    let storageGet (key: string) : string = jsNative

    [<Emit("localStorage.setItem($0, $1)")>]
    let storageSet (key: string) (value: string) : unit = jsNative

    [<Emit("navigator.clipboard.writeText($0).catch(() => {})")>]
    let clipboardWrite (text: string) : unit = jsNative

    [<Emit("window.print()")>]
    let printPage () : unit = jsNative

    /// Opens a file picker and passes the chosen file's text to the callback.
    [<Emit("(function(cb){var i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=function(){var f=i.files[0];if(!f)return;var r=new FileReader();r.onload=function(){cb(String(r.result))};r.readAsText(f)};i.click()})($0)")>]
    let pickTextFile (onText: string -> unit) : unit = jsNative

    /// Speaks a short phrase with the browser's built-in voice. Never throws.
    [<Emit("(function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })($0)")>]
    let speak (text: string) : unit = jsNative

    let saveText (filename: string) (mime: string) (content: string) =
        let url = objectUrl (makeBlob content mime)
        let a = document.createElement "a" :?> Browser.Types.HTMLAnchorElement
        a.href <- url
        a.setAttribute ("download", filename)
        document.body.appendChild a |> ignore
        a.click ()
        document.body.removeChild a |> ignore
