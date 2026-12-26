pipeline {
  agent any
  triggers { githubPush() }
  options { disableConcurrentBuilds() }
  environment { IMAGE_TAG = "${env.BUILD_NUMBER}" }

  stages {
    stage('Docker Versions') {
      steps {
        sh 'docker version'
        sh 'docker compose version'
      }
    }
    stage('Build') {
      steps {
        sh 'rm -f junit-*.xml'
        sh 'docker build -t portal:$IMAGE_TAG .'
      }
    }
    stage('Test with Docker') {
      steps {
        sh 'docker run --name test-docker-$BUILD_NUMBER portal:$IMAGE_TAG npx jest --ci --forceExit --reporters=default --reporters=jest-junit'
      }
      post {
        always { sh 'docker cp test-docker-$BUILD_NUMBER:/app/junit.xml junit-docker.xml || true' }
      }
    }
    stage('Test with Compose') {
      steps {
        sh 'docker compose run --name test-compose-$BUILD_NUMBER test npx jest --ci --forceExit --reporters=default --reporters=jest-junit'
      }
      post {
        always { sh 'docker cp test-compose-$BUILD_NUMBER:/app/junit.xml junit-compose.xml || true' }
      }
    }
    stage('Deploy') {
      steps {
        sh 'docker compose up -d --no-build portal'
      }
    }
    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
          sh '''
            echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
            docker tag portal:$IMAGE_TAG $DOCKER_USER/assignment-portal:$GIT_COMMIT
            docker push $DOCKER_USER/assignment-portal:$GIT_COMMIT || docker push $DOCKER_USER/assignment-portal:$GIT_COMMIT || docker push $DOCKER_USER/assignment-portal:$GIT_COMMIT
            docker logout
          '''
        }
      }
    }
    stage('Health Check') {
      steps {
        sh 'docker compose up -d --no-build --wait --wait-timeout 90 portal'
        sh 'docker compose exec -T portal wget -qO- http://127.0.0.1:3000/api/submissions'
        sh 'docker compose ps'
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'junit-*.xml'
      sh 'docker rm -f test-docker-$BUILD_NUMBER test-compose-$BUILD_NUMBER || true'
    }
  }
}



