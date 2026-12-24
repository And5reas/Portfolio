import { lazy } from "react"

// Project images
import MoreLife  from "./../assets/images/MoreLife.png"
import MazeCave  from "./../assets/images/MazeCave.png"
import Eclusa    from "./../assets/images/Eclusa.png"
import Braco     from "./../assets/images/BracoRobo.png"
import Merconomy from "./../assets/images/Merconomy.png"
import Unisanta  from "./../assets/images/Unisanta.png"
import InscricaoUnisanta from "./../assets/images/InscricaoUnisanta.png"
import BalancaInteligente from "./../assets/images/BalancaInteligente.png"
import And5reasFirefly from "./../assets/images/And5reasFirefly.png"

// Icon title
import GitHubLogo from  "./../assets/svg/githubLogo.svg"
import Play       from  "./../assets/svg/play.svg"
import Globe      from  "./../assets/svg/globe.svg"

// Assets from projects
import MensaoHonrosa from "./../pdfs/Menção Honrosa Engenharia Computação.pdf"
import RevistaCREA   from "./../pdfs/Revista CREA MoreLife.pdf"
import MazeCaveCobric from "./../assets/images/MazeCaveCobric.jpeg"

export default [
    {
        "id": 7,
        "featured": true,
        "tags": ["C", "LVGL", "Buildroot", "Docker", "FastAPI"],
        "link": "https://github.com/Linkado36778/Smart_Balance_Backend",
        "linkImage": GitHubLogo,
        "image": BalancaInteligente,
        "title": "Balança Inteligente",
        "description": <>
            <p>Meu TCC de Engenharia da Computação na Unisanta, feito em equipe com mais três pessoas. É uma balança que pesa o alimento, o identifica pela câmera e calcula os seus nutrientes. O resultado vai para um aplicativo, onde o paciente registra as refeições e o nutricionista pode acompanhá-lo.</p>
            <p><strong>Fui o principal responsável por:</strong></p>
            <ul>
                <li><strong>Liderança:</strong> comandei a equipe durante o projeto.</li>
                <li><strong>Firmware:</strong> desenvolvi o programa da balança em C, com a interface da tela touch em LVGL.</li>
                <li><strong>Imagem Linux:</strong> criei com o Buildroot o sistema que roda no Raspberry Pi Zero 2 W.</li>
                <li><strong>Servidor:</strong> preparei o ambiente do backend, com Docker, Nginx Proxy Manager e Cloudflare.</li>
                <li><strong>Integração:</strong> garanti que balança, backend e aplicativo funcionassem juntos.</li>
            </ul>
            <p>O backend usa Python, FastAPI e PostgreSQL, com o modelo SigLIP para reconhecer os alimentos, e o aplicativo foi feito em Kotlin com Compose Multiplatform. Veja o código: <a href="https://github.com/n0cturnes/balanca_inteligente_frontend_app" target="_blank">aplicativo</a>, <a href="https://github.com/n0cturnes/balanca_inteligente_circuit" target="_blank">circuito</a> e <a href="https://github.com/Linkado36778/Smart_Balance_Backend" target="_blank">backend</a>.</p>
        </>,
        "assets": []
    },
    {
        "id": 8,
        "tags": ["Flutter", "Firefly III", "IA"],
        "link": "https://forgejo.andreaswilliamporcel.com.br/And5reas/Financial_firefly_app",
        "linkImage": Globe,
        "image": And5reasFirefly,
        "title": "And5reasFirefly",
        "description": <>
            <p><strong>Meu primeiro projeto com cerca de 90% do desenvolvimento feito com IA.</strong> É um <a href="https://forgejo.andreaswilliamporcel.com.br/And5reas/Financial_firefly_app" target="_blank">aplicativo</a> de finanças pessoais para Android, feito em Flutter.</p>
            <p><strong>Integrado ao Firefly III:</strong> o app usa a API do <a href="https://www.firefly-iii.org/" target="_blank">Firefly III</a>, um gerenciador financeiro de código aberto, como backend. Por ele, registro despesas, receitas e transferências e acompanho contas, orçamentos, assinaturas, cofrinhos e relatórios.</p>
            <p>Também funciona sem conexão: as alterações ficam guardadas no celular e são enviadas quando o servidor volta a responder.</p>
        </>,
        "assets": []
    },
    {
        "id": 6,
        "link": "https://inscricao.unisanta.br/",
        "linkImage": Globe,
        "image": InscricaoUnisanta,
        "title": "Portal de Inscrição",
        "description": <p>Participei do projeto do <a href="https://inscricao.unisanta.br/" target="_blank">portal de inscrição</a> da Universidade Santa Cecília (Unisanta). É por ele que os candidatos se inscrevem no vestibular e nos demais processos seletivos, escolhendo o processo e o curso desejado, e depois voltam para acompanhar a sua inscrição.</p>,
        "assets": []
    },
    {
        "id": 5,
        "link": "https://unisanta.br/",
        "linkImage": Globe,
        "image": Unisanta,
        "title": "Site da Unisanta",
        "description": <p>Participei do projeto do <a href="https://unisanta.br/" target="_blank">site institucional</a> da Universidade Santa Cecília (Unisanta). O portal reúne os cursos de graduação, pós-graduação, mestrado, doutorado e extensão, nas modalidades presencial, semipresencial e EaD, além das formas de ingresso, notícias e agenda de eventos da universidade.</p>,
        "assets": []
    },
    {
        "id": 0,
        "tags": ["Python", "Kivy", "Arduino"],
        "link": "https://engenharia.unisanta.br/computacao/noticias/morelife-premiado-em-dois-congressos-e-citado-na-revista-do-crea-sp-projeto-do-curso-de-engenharia-de-computacao-visa-prevenir-problemas-cardiacos/", 
        "linkImage": GitHubLogo,
        "image": MoreLife, 
        "imageFit": "contain",
        "title": "MoreLife", 
        "interactive": {
            "label": "Visualizar software",
            "content": lazy(() => import("./../softwares/MoreLife/MoreLife.jsx"))
        },
        "description": <p>O <a href="https://github.com/And5reas/MoreLifeProjectt" target="_blank">MoreLife</a> foi criado com o objetivo de monitorar os batimentos cardíacos de pessoas que jogam videogames competitivamente por muito tempo. Também, e não menos importante, para pessoas que têm problemas cardíacos e gostam de jogar. Essa ideia surgiu quando um amigo meu, chamado Henrique Sartori, parou de jogar por conta de ter sofrido uma arritmia cardíaca depois de uma jogatina de League of Legends.<br /> O programa foi desenvolvido em Python, utilizando Kivy como linguagem de criação de interfaces gráficas. Este projeto premiou a mim e à minha equipe com o primeiro lugar e <button type="button" className="label" data-asset="0/Mensao">Menção Honrosa</button> na 15ª edição do COBRIC (Congresso de Iniciação Científica), também ficamos entre os 10 melhores na 23ª edição do CONIC (Congresso Nacional de Iniciação Científica). Além disso, este projeto foi publicado na revista <button type="button" className="label" data-asset="0/Revista">CREA-SP</button>.</p>,
        "assets": [
            {
                "id": "Mensao",
                "file": MensaoHonrosa + "#toolbar=0",
                "heigth": "",
                "width": ""
            },
            {
                "id": "Revista",
                "file": RevistaCREA  + "#toolbar=0",
                "heigth": "1020px",
                "width": "790px"
            }]
    },
    {
        "id": 3,
        "tags": ["Python", "OpenCV", "Three.js"],
        "link": "https://youtu.be/PxC6bvO2P40", 
        "linkImage": Play,
        "image": Braco, 
        "title": "Braço Hidráulico",
        "interactive": {
            "label": "Ver modelo em 3D",
            "content": lazy(() => import("./../models/BracoHidraulico/BracoHidraulico.jsx"))
        },
        "description": <p>Este projeto deu bastante trabalho. Trata-se de um braço hidráulico controlado por gestos. A parte física do projeto foi feita de papelão, com o objetivo de mostrar que não é preciso de materiais sofisticados para realizar um projeto ambicioso como este, seringas que funcionam como pistões, e motores de torque para poder "pressurizar" a água e empurrar as seringas que estão nas articulações do braço, realizando os movimentos. O software utilizado no projeto para interpretar os gestos foi desenvolvido em Python, utilizando a biblioteca OpenCV.</p>,
        "assets": []
    },
    {
        "id": 1,
        "tags": ["C#", "React"],
        "link": "https://github.com/And5reas/Jogo-Matam-tica-3-ano",
        "linkImage": GitHubLogo,
        "image": MazeCave,
        "title": "MazeCave",
        "interactive": {
            "label": "▶ Jogar no navegador",
            "content": lazy(() => import("./../games/MazeCave/MazeCave.jsx"))
        },
        "description": <p>Criei este jogo na faculdade, mais especificamente, no meu 2° semestre. O objetivo deste jogo é responder perguntas de matemática enquanto resolve um labirinto. A dificuldade deste videogame é responder as perguntas e terminar o labirinto dentro de um tempo limite. É bem divertido de jogar, apesar da pouca complexidade. Dito isso, este jogo foi pensado para crianças da terceira série do ensino fundamental. <br /> O MazeCave também foi apresentado na 15ª edição do <button type="button" className="label" data-asset="1/MazeCaveCobric">COBRIC</button>, junto do MoreLife. Além disso, tive a oportunidade de patentear este jogo por meio da própria faculdade.</p>,
        "assets": [
            {
            "id": "MazeCaveCobric",
            "file": MazeCaveCobric + "#toolbar=0",
            "heigth": "855px",
            "width": "480px"
            },
        ]
    },
    {
        "id": 2,
        "tags": ["Assembly", "ATmega328P", "Impressão 3D"],
        "link": "https://youtu.be/ugYoCa_jXs0",
        "linkImage": Play,
        "image": Eclusa,
        "title": "Sistema de Eclusas",
        "description": <p>Maquete do funcionamento do canal do Panamá, projeto desenvolvido nas aulas de Arquitetura de Hardware, tem o intuito de simular a elevação da água, rebaixamento da água e abertura da comporta, para a passagem do navio. O trabalho foi constituído por bombas d'água, confeccionadas do zero, impressões 3D, sensores de nível, mangueiras e um micro controlador ATmega328P, programado em Assembly. A escolha de materiais recicláveis para a realização do projeto foi uma decisão consciente e alinhada com os princípios de sustentabilidade e respeito ao meio ambiente</p>,
        "assets": []
    },
    {
        "id": 4,
        "tags": ["React Native", "Python", "Django"],
        "link": "https://github.com/And5reas/AppCompras", 
        "linkImage": GitHubLogo,
        "image": Merconomy, 
        "title": "Merconomy",
        "description": <p>Criei este aplicativo nas aulas de React-Native da minha faculdade. A intenção desse aplicativo (ainda em desenvolvimento) é gerenciar o custo de despesas de mercados. Também contará com uma ferramenta que lê a etiqueta do produto, pela câmera, e cadastra as informações durante as compras do usuário. Além disso, terá uma aba social para compartilhar promoções de produtos em mercados. O BackEnd está sendo feito em Python, utilizando o framework Django.</p>,
        "assets": []
    },
];
