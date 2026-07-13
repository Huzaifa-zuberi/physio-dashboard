namespace Physio

/// Google Gemini interop: drafts SOAP note sections from session data.
module Ai =
    open Fable.Core

    /// draftSoap(apiKey, payload, onOk(assessment, plan), onErr(message))
    [<Import("draftSoap", "./gemini.js")>]
    let draftSoap
        (apiKey: string)
        (payload: string)
        (onOk: System.Action<string, string>)
        (onErr: System.Action<string>)
        : unit =
        jsNative
