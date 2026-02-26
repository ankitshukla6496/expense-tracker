pipeline {
    agent any

    environment {
        IMAGE_NAME = 'expense-tracker'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'pip install -r requirements.txt'
            }
        }

        stage('Lint') {
            steps {
                sh 'python -m py_compile app.py && echo "Syntax OK"'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
                sh "docker tag ${IMAGE_NAME}:${IMAGE_TAG} ${IMAGE_NAME}:latest"
            }
        }

        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                sh 'docker compose up -d --build'
                echo 'Deployed successfully.'
            }
        }
    }

    post {
        always {
            echo "Build #${env.BUILD_NUMBER} finished — status: ${currentBuild.currentResult}"
        }
        failure {
            echo 'Build failed. Check logs above.'
        }
    }
}
