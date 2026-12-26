let recorder;
let chunks = [];

const record =
    document.getElementById("record");

const status =
    document.getElementById("status");


record.onclick = async () => {

    if (
        recorder &&
        recorder.state === "recording"
    ) {

        recorder.stop();

        record.textContent =
            "Start Recording";

        status.textContent =
            "Uploading...";

        return;
    }


    const stream =
        await navigator
            .mediaDevices
            .getUserMedia({
                audio: true
            });


    chunks = [];


    recorder =
        new MediaRecorder(stream);


    recorder.ondataavailable =
        event => {

            chunks.push(
                event.data
            );

        };


    recorder.onstop =
        async () => {

            stream
                .getTracks()
                .forEach(
                    track =>
                        track.stop()
                );


            const blob =
                new Blob(
                    chunks,
                    {
                        type:
                            "audio/webm"
                    }
                );


            const formData =
                new FormData();


            formData.append(
                "file",
                blob,
                "question.webm"
            );


            try {

                const response =
                    await fetch(
                        "/voice",
                        {
                            method: "POST",
                            body: formData
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.detail ||
                        "Request failed"
                    );

                }


                render(data);


                status.textContent =
                    "Done";

            }

            catch (error) {

                status.textContent =
                    error.message;

            }

        };


    recorder.start();


    record.textContent =
        "Stop Recording";


    status.textContent =
        "Listening...";

};


function render(data) {

    document
        .getElementById(
            "transcript"
        )
        .textContent =
            data.transcript;


    document
        .getElementById(
            "answer"
        )
        .textContent =
            data.answer;


    document
        .getElementById(
            "metrics"
        )
        .textContent =

        `Total: ${data.latency_ms} ms\n` +

        Object.entries(
            data.stages_ms
        )
        .map(
            ([key, value]) =>
                `${key}: ${value} ms`
        )
        .join("\n");


    document
        .getElementById(
            "sources"
        )
        .innerHTML =

        data.sources
        .map(
            (source, index) =>

                `<div class="source">
                    <b>
                        ${index + 1}.
                        ${escapeHtml(
                            source.metadata.source ||
                            "source"
                        )}
                    </b>

                    <br>

                    Score:
                    ${source.score.toFixed(3)}

                    <br>

                    ${escapeHtml(
                        source.text
                    )}
                </div>`
        )
        .join("");
}


function escapeHtml(text) {

    return String(text)
        .replace(
            /[&<>"']/g,
            character => ({

                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"

            })[character]
        );
}