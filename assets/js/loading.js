const loadingElement = document.getElementById("loading");
const numbersElement = document.getElementById("numbers");


var intervalTime=5000;

const scores = [
    100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000,"من سيربح المليون"
];



    function randomPosition() {
        /*Start: 30% of the screen 
    End: 70% of the screen
    */
        const x = Math.random() * (window.innerWidth * 0.4) + window.innerWidth * 0.3;
        const y = Math.random() * (window.innerHeight * 0.4) + window.innerHeight * 0.3;
    
        return { x, y };
    }




function startGame() {
    window.location.href = 'home.html'; 
  
}

  
   document.getElementById("startButton").addEventListener("click", () => {
    loadingElement.style.display="block";
    intervalTime = 1000;
    playSound("bg-music");
    startLoading();
});
    function startLoading() {
        startButton.style.display = "none";
     
        setTimeout(() => {
            loadingElement.style.display = "none";
            showNumbers();
        }, 2000);
    
    }

    

    function showNumbers() {
        numbersElement.style.display = "block";
        let index = 0;
    
        const interval = setInterval(() => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            if (index !== scores.length - 2) {
             
            const { x, y } = randomPosition();
            numbersElement.style.left = `${x}px`;
            numbersElement.style.top = `${y}px`;}
            else if (index === scores.length - 2 ) {
                numbersElement.classList.add("final");
               
                numbersElement.style.left = `${centerX}px`;
                numbersElement.style.top = `${ centerY}px`;
    
            }
    else {
        numbersElement.style.left = `${centerX}px`;
        numbersElement.style.top = `${ centerY}px`;
      
    }
            numbersElement.innerText = scores[index].toLocaleString();
            numbersElement.style.animation = "none"; // Reset animation
            void numbersElement.offsetWidth; // Trigger reflow
            if (index < scores.length - 2 ) {
            numbersElement.style.animation = "scaleSmooth 1s ease-in-out";
            }
            else if (index===scores.length - 2) {
                numbersElement.style.animation = "finalScale 6s ease-in-out";
                intervalTime=9000;
            }
            else{
                numbersElement.classList.remove("final");
                numbersElement.classList.add("text");
               
             
            }
            index++;
            if (index >= scores.length) {
               
    
                clearInterval(interval);
                numbersElement.style.display = "none";
            const logo = document.getElementById("millionLogo");
            logo.style.display = "block";
                setTimeout(() => {
             
                  
                   
                  
                    setTimeout(() => {
                    stopSound("bg-music");
                    window.location.href='menu.html'
                }, 3000);
                }, 9000);
            }
        }, intervalTime);
    }

    function playSound(id) {
        const sound = document.getElementById(id);
        sound.currentTime = 0;
        sound.play();
      }
    
      function stopSound(id) {
        const sound = document.getElementById(id);
        sound.pause();
        sound.currentTime = 0;
      }