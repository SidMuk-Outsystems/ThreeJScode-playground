window.onload = function () {

    /* -----------------------------
       Initialize CodeMirror Editors
    ------------------------------*/

    let htmlEditor = CodeMirror.fromTextArea(
        document.getElementById("html"),
        {
            mode: "xml",
            lineNumbers: true,
            theme: "default"
        });

    let cssEditor = CodeMirror.fromTextArea(
        document.getElementById("css"),
        {
            mode: "css",
            lineNumbers: true
        });

    let jsEditor = CodeMirror.fromTextArea(
        document.getElementById("js"),
        {
            mode: "javascript",
            lineNumbers: true
        });


    /* -----------------------------
       Button Events
    ------------------------------*/

    document.getElementById("runBtn").onclick = runCode;

    document.getElementById("downloadBtn").onclick = downloadHTML;

    document
        .getElementById("autoRun")
        .addEventListener("change", toggleAutoRun);


    /* -----------------------------
       Run Code
    ------------------------------*/

    function runCode() {

        let html = htmlEditor.getValue();
        let css = cssEditor.getValue();
        let js = jsEditor.getValue();

        let iframe = document.getElementById("preview");

        let consoleDiv = document.getElementById("console");
        consoleDiv.innerHTML = "";

        let code = `
    <!DOCTYPE html>
    <html>
    
    <head>
    <style>
    ${css}
    </style>
    </head>
    
    <body>
    
    ${html}
    
    <script>
    
    function sendLog(...args){
    parent.postMessage(
    {type:"console",data:args},
    "*"
    );
    }
    
    console.log = sendLog;
    
    window.onerror = function(msg){
    sendLog("Error:",msg);
    };
    
    try{
    ${js}
    }catch(e){
    sendLog("Error:",e.message);
    }
    
    <\/script>
    
    </body>
    </html>
    `;

        let doc =
            iframe.contentDocument ||
            iframe.contentWindow.document;

        doc.open();
        doc.write(code);
        doc.close();

    }


    /* -----------------------------
       Console Bridge
    ------------------------------*/

    window.addEventListener("message", function (event) {

        if (!event.data) return;

        if (event.data.type === "console") {

            let consoleDiv =
                document.getElementById("console");

            consoleDiv.innerHTML +=
                event.data.data.join(" ")
                + "<br>";

        }

    });


    /* -----------------------------
       Auto Run
    ------------------------------*/

    function autoRunHandler() {
        runCode();
    }

    function toggleAutoRun() {

        let auto =
            document.getElementById("autoRun");

        let runBtn =
            document.getElementById("runBtn");

        if (auto.checked) {

            runBtn.disabled = true;

            htmlEditor.on("change", autoRunHandler);
            cssEditor.on("change", autoRunHandler);
            jsEditor.on("change", autoRunHandler);

        } else {

            runBtn.disabled = false;

            htmlEditor.off("change", autoRunHandler);
            cssEditor.off("change", autoRunHandler);
            jsEditor.off("change", autoRunHandler);

        }

    }


    /* -----------------------------
       Download HTML
    ------------------------------*/

    function downloadHTML() {

        let html = htmlEditor.getValue();
        let css = cssEditor.getValue();
        let js = jsEditor.getValue();

        let finalHTML = `
    <!DOCTYPE html>
    <html>
    
    <head>
    
    <style>
    ${css}
    </style>
    
    </head>
    
    <body>
    
    ${html}
    
    <script>
    ${js}
    <\/script>
    
    </body>
    
    </html>
    `;

        let blob =
            new Blob([finalHTML], {
                type: "text/html"
            });

        let a = document.createElement("a");

        a.href = URL.createObjectURL(blob);

        a.download = "project.html";

        a.click();

    }

};