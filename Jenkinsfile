pipeline {
    agent any

    environment {
        DOCKER_HUB_USER   = 'your-dockerhub-username'
        IMAGE_BACKEND     = "${DOCKER_HUB_USER}/shopease-backend"
        IMAGE_FRONTEND    = "${DOCKER_HUB_USER}/shopease-frontend"
        IMAGE_TAG         = "${env.BUILD_NUMBER}"
        SONAR_PROJECT_KEY = 'shopease'
        MONGO_URI         = 'mongodb://localhost:27017/shopease_test'
    }

    stages {

        // ── 1. Checkout ──────────────────────────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "✅ Code checked out | Branch: ${env.BRANCH_NAME} | Build: #${env.BUILD_NUMBER}"
            }
        }

        // ── 2. Install Dependencies ──────────────────────────────────────────
        stage('Install Dependencies') {
            parallel {
                stage('Backend Deps') {
                    steps {
                        dir('backend') { sh 'npm install' }
                    }
                }
                stage('Frontend Deps') {
                    steps {
                        dir('frontend') { sh 'npm install' }
                    }
                }
            }
            post { success { echo '✅ Dependencies installed' } }
        }

        // ── 3. SonarQube Code Analysis ───────────────────────────────────────
        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    dir('backend') {
                        sh """
                            sonar-scanner \
                              -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                              -Dsonar.projectName='ShopEase E-commerce' \
                              -Dsonar.sources=. \
                              -Dsonar.exclusions=node_modules/**,seed/**,logs/** \
                              -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info
                        """
                    }
                }
            }
        }

        // ── 4. Quality Gate ──────────────────────────────────────────────────
        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
            post { success { echo '✅ Quality gate passed' } }
        }

        // ── 5. Build Docker Images (Parallel) ────────────────────────────────
        stage('Build Docker Images') {
            parallel {
                stage('Build Backend') {
                    steps {
                        sh "docker build -t ${IMAGE_BACKEND}:${IMAGE_TAG} -t ${IMAGE_BACKEND}:latest ./backend"
                        echo "✅ Backend image built: ${IMAGE_BACKEND}:${IMAGE_TAG}"
                    }
                }
                stage('Build Frontend') {
                    steps {
                        sh """
                            docker build \
                              --build-arg REACT_APP_API_URL=/api \
                              -t ${IMAGE_FRONTEND}:${IMAGE_TAG} \
                              -t ${IMAGE_FRONTEND}:latest \
                              ./frontend
                        """
                        echo "✅ Frontend image built: ${IMAGE_FRONTEND}:${IMAGE_TAG}"
                    }
                }
            }
        }

        // ── 6. Trivy Security Scan (Parallel) ────────────────────────────────
        stage('Trivy Security Scan') {
            parallel {
                stage('Scan Backend Image') {
                    steps {
                        sh """
                            trivy image \
                              --exit-code 1 \
                              --severity HIGH,CRITICAL \
                              --no-progress \
                              --format table \
                              ${IMAGE_BACKEND}:${IMAGE_TAG}
                        """
                    }
                }
                stage('Scan Frontend Image') {
                    steps {
                        sh """
                            trivy image \
                              --exit-code 1 \
                              --severity HIGH,CRITICAL \
                              --no-progress \
                              --format table \
                              ${IMAGE_FRONTEND}:${IMAGE_TAG}
                        """
                    }
                }
            }
            post { success { echo '✅ No HIGH/CRITICAL vulnerabilities found' } }
        }

        // ── 7. Push to Docker Hub ────────────────────────────────────────────
        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                    sh "docker push ${IMAGE_BACKEND}:${IMAGE_TAG} && docker push ${IMAGE_BACKEND}:latest"
                    sh "docker push ${IMAGE_FRONTEND}:${IMAGE_TAG} && docker push ${IMAGE_FRONTEND}:latest"
                }
            }
            post { success { echo '✅ Images pushed to Docker Hub' } }
        }

        // ── 8. Deploy to Kubernetes ──────────────────────────────────────────
        stage('Deploy to Kubernetes') {
            steps {
                withKubeConfig([credentialsId: 'kubeconfig-creds']) {
                    sh 'kubectl apply -f k8s/deployment.yaml'
                    sh "kubectl set image deployment/shopease-backend backend=${IMAGE_BACKEND}:${IMAGE_TAG} -n shopease"
                    sh "kubectl set image deployment/shopease-frontend frontend=${IMAGE_FRONTEND}:${IMAGE_TAG} -n shopease"
                    sh 'kubectl rollout status deployment/shopease-backend -n shopease --timeout=120s'
                    sh 'kubectl rollout status deployment/shopease-frontend -n shopease --timeout=120s'
                    sh 'kubectl get pods -n shopease'
                }
            }
            post { success { echo '✅ Deployed to Kubernetes successfully' } }
        }

        // ── 9. Smoke Test ────────────────────────────────────────────────────
        stage('Smoke Test') {
            steps {
                withKubeConfig([credentialsId: 'kubeconfig-creds']) {
                    sh '''
                        POD_NAME=$(kubectl get pods -n shopease -l app=shopease-backend -o jsonpath="{.items[0].metadata.name}")
                        kubectl exec -n shopease $POD_NAME -- wget -qO- http://localhost:5000/api/health || exit 1
                        echo "✅ Health check passed"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo """
            ╔══════════════════════════════════════════╗
            ║  ✅ ShopEase Pipeline SUCCESS             ║
            ║  Build  : #${env.BUILD_NUMBER}           ║
            ║  Branch : ${env.BRANCH_NAME}             ║
            ╚══════════════════════════════════════════╝
            """
        }
        failure {
            echo '❌ Pipeline FAILED — Check the logs above for errors.'
        }
        always {
            sh 'docker logout || true'
            cleanWs()
        }
    }
}
