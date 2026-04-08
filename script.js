document.addEventListener('DOMContentLoaded', () => {
    const personInput = document.getElementById('person-input');
    const sareeInput = document.getElementById('saree-input');
    
    const personPreviewContainer = document.getElementById('person-preview-container');
    const sareePreviewContainer = document.getElementById('saree-preview-container');
    
    const generateBtn = document.getElementById('generate-btn');
    const resetBtn = document.getElementById('reset-btn');
    
    const uploadStage = document.getElementById('upload-stage');
    const processingStage = document.getElementById('processing-stage');
    const resultStage = document.getElementById('result-stage');
    
    const resultImg = document.getElementById('result-image');
    const downloadBtn = document.getElementById('download-btn');

    let personFile = null;
    let sareeFile = null;

    // Handle Image Previews
    function handleUpload(input, container, type) {
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                if (type === 'person') personFile = file;
                if (type === 'saree') sareeFile = file;
                
                const reader = new FileReader();
                reader.onload = (event) => {
                    container.innerHTML = `<img src="${event.target.result}" class="preview-img" alt="Uploaded Preview">`;
                };
                reader.readAsDataURL(file);

                checkReadyState();
            }
        });
    }

    handleUpload(personInput, personPreviewContainer, 'person');
    handleUpload(sareeInput, sareePreviewContainer, 'saree');

    function checkReadyState() {
        if (personFile && sareeFile) {
            generateBtn.disabled = false;
        }
    }

    // Handle Generation API Call
    generateBtn.addEventListener('click', async () => {
        if (!personFile || !sareeFile) return;

        // Transition to Processing Stage
        uploadStage.classList.remove('active');
        uploadStage.classList.add('hidden');
        processingStage.classList.remove('hidden');
        processingStage.classList.add('active');

        // Fake processing steps animation
        const steps = [
            document.getElementById('step-1'),
            document.getElementById('step-2'),
            document.getElementById('step-3'),
            document.getElementById('step-4')
        ];
        
        // This visual step animation happens independently while the API is processing
        let currentStep = 0;
        const stepInterval = setInterval(() => {
            if (currentStep < steps.length) {
                steps.forEach(s => s.classList.remove('active'));
                steps[currentStep].classList.add('active');
                currentStep++;
            }
        }, 1200);

        // API Call
        const formData = new FormData();
        formData.append('personImage', personFile);
        formData.append('sareeImage', sareeFile);

        try {
            const response = await fetch('http://127.0.0.1:8001/api/try-on', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            
            clearInterval(stepInterval);

            if (data.status === 'success') {
                // Transition to Result Stage
                processingStage.classList.remove('active');
                processingStage.classList.add('hidden');
                resultStage.classList.remove('hidden');
                resultStage.classList.add('active');

                resultImg.src = data.result_image_url;
                downloadBtn.href = data.result_image_url;
            } else {
                alert("Error generating try-on: " + data.message);
                resetApp();
            }

        } catch (error) {
            clearInterval(stepInterval);
            console.error("API Error", error);
            alert("Something went wrong with the AI server.");
            resetApp();
        }
    });

    // Reset App
    function resetApp() {
        personFile = null;
        sareeFile = null;
        personInput.value = '';
        sareeInput.value = '';
        
        personPreviewContainer.innerHTML = `
            <i class="fa-regular fa-user action-icon"></i>
            <h3>Your Photo</h3>
            <p>Full body, front-facing</p>
        `;
        sareePreviewContainer.innerHTML = `
            <i class="fa-solid fa-border-all action-icon"></i>
            <h3>Saree Image</h3>
            <p>Fabric design</p>
        `;
        
        generateBtn.disabled = true;

        resultStage.classList.remove('active');
        resultStage.classList.add('hidden');
        processingStage.classList.remove('active');
        processingStage.classList.add('hidden');
        
        uploadStage.classList.remove('hidden');
        uploadStage.classList.add('active');
    }

    resetBtn.addEventListener('click', resetApp);
});
