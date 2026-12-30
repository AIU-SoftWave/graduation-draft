FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS build
WORKDIR /src

COPY SafetyPlatform.Api.csproj ./
RUN dotnet restore SafetyPlatform.Api.csproj

COPY . ./
RUN dotnet publish SafetyPlatform.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine AS runtime
WORKDIR /app

COPY --from=build /app/publish ./
RUN mkdir -p /data/snapshots /data/reference-frames \
    && chown -R "$APP_UID:$APP_UID" /data

USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "SafetyPlatform.Api.dll"]
